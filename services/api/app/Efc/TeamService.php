<?php

declare(strict_types=1);

namespace App\Efc;

use App\Models\Efc\Challenge;
use App\Models\Efc\Edition;
use App\Models\Efc\Hub;
use App\Models\Efc\Participant;
use App\Models\Efc\Team;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

final class TeamService
{
    /** @return list<array{code:string, message:string}> */
    public function blockers(Team $team): array
    {
        $team->loadMissing('edition');
        $members = $team->members()->get()->map(static fn (Participant $m): array => [
            'cadre' => $m->cadre->value,
            'full_name' => $m->full_name,
            'verification_status' => $m->verification_status,
            'charter_accepted' => $m->charter_accepted_at !== null,
            'institution_name' => $m->institution_name,
        ])->all();

        return TeamEvaluator::blockers($members, (int) $team->edition->min_distinct_institutions);
    }

    public function reevaluate(Team $team): Team
    {
        $team->refresh();
        $next = TeamEvaluator::statusFor($team->status, $this->blockers($team));
        if ($next !== $team->status) {
            $team->status = $next;
            $team->save();
            ActivityLog::record($team->edition_id, 'system', null, "team.{$next->value}", $team);
        }

        return $team;
    }

    public function create(Participant $participant, string $name, ?int $challengeId): Team
    {
        $edition = $participant->edition;
        $this->assertFormationOpen($edition);
        $this->assertCanJoinATeam($participant);

        $hub = $participant->hub;
        if ($hub->remainingCapacity() < 1) {
            throw new RuleViolation('hub_full', "{$hub->name} has no team places left. Join an existing team or enter the matching pool.");
        }

        $challenge = $this->resolveChallenge($edition, $challengeId ?? $participant->preferred_challenge_id);

        $team = DB::transaction(function () use ($participant, $name, $challenge, $hub): Team {
            $team = Team::query()->create([
                'edition_id' => $participant->edition_id,
                'challenge_id' => $challenge->id,
                'hub_id' => $hub->id,
                'name' => $name,
                'invite_code' => $this->uniqueInviteCode(),
                'status' => TeamStatus::Forming,
                'formed_by' => 'self',
                'contact_participant_id' => $participant->id,
            ]);
            $participant->forceFill(['team_id' => $team->id, 'matching_opt_in' => false])->save();

            return $team;
        });

        ActivityLog::record($team->edition_id, 'participant', $participant->id, 'team.created', $team);

        return $this->reevaluate($team);
    }

    public function join(Participant $participant, string $inviteCode): Team
    {
        $this->assertFormationOpen($participant->edition);
        $this->assertCanJoinATeam($participant);

        $team = Team::query()
            ->where('edition_id', $participant->edition_id)
            ->where('invite_code', strtoupper(trim($inviteCode)))
            ->first();

        if ($team === null || ! $team->status->isActive()) {
            throw new RuleViolation('invite_invalid', 'That invite code does not match an open team.');
        }
        if ($team->hub_id !== $participant->hub_id) {
            throw new RuleViolation('hub_mismatch', "This team builds at {$team->hub->name}. Members must build at the same hub.");
        }
        $this->seat($team, $participant);

        ActivityLog::record($team->edition_id, 'participant', $participant->id, 'team.joined', $team, ['cadre' => $participant->cadre->value]);

        return $this->reevaluate($team);
    }

    public function leave(Participant $participant): void
    {
        $this->assertFormationOpen($participant->edition);
        $team = $participant->team;
        if ($team === null) {
            throw new RuleViolation('no_team', 'You are not on a team.');
        }

        DB::transaction(function () use ($participant, $team): void {
            $participant->forceFill(['team_id' => null])->save();
            $remaining = $team->members()->get();
            if ($remaining->isEmpty()) {
                $team->delete();

                return;
            }
            if ($team->contact_participant_id === $participant->id) {
                $team->forceFill(['contact_participant_id' => $remaining->first()->id])->save();
            }
        });

        ActivityLog::record($participant->edition_id, 'participant', $participant->id, 'team.left', $team);

        if (Team::query()->whereKey($team->id)->exists()) {
            $this->reevaluate($team);
        }
    }

    /**
     * An organiser swaps a member who dropped out for the next waiting
     * student of the same cadre at the same hub, or a named one.
     */
    public function replace(Team $team, Participant $outgoing, ?Participant $replacement): Participant
    {
        $edition = $team->edition;
        if (! in_array($edition->status, [EditionStatus::TeamFormation, EditionStatus::Building], true)) {
            throw new RuleViolation('replacement_closed', 'Members can be replaced only during team formation or the build phase.');
        }
        if ($outgoing->team_id !== $team->id) {
            throw new RuleViolation('not_a_member', 'That participant is not on this team.');
        }

        $replacement ??= $this->waitingPool($edition->id, $team->hub_id)
            ->where('cadre', $outgoing->cadre->value)
            ->first();

        if ($replacement === null) {
            throw new RuleViolation('no_replacement', "No verified {$outgoing->cadre->value} is waiting at this hub.");
        }
        if ($replacement->cadre !== $outgoing->cadre || $replacement->hub_id !== $team->hub_id
            || $replacement->team_id !== null || ! $replacement->isVerified() || $replacement->withdrawn
            || $replacement->edition_id !== $edition->id) {
            throw new RuleViolation('replacement_ineligible', 'The replacement must be a verified, unassigned participant of the same cadre at the same hub.');
        }

        DB::transaction(function () use ($team, $outgoing, $replacement): void {
            $outgoing->forceFill(['team_id' => null, 'withdrawn' => true, 'matching_opt_in' => false])->save();
            $replacement->forceFill(['team_id' => $team->id, 'matching_opt_in' => false])->save();
            if ($team->contact_participant_id === $outgoing->id) {
                $team->forceFill(['contact_participant_id' => $replacement->id])->save();
            }
        });

        ActivityLog::record($edition->id, 'admin', null, 'team.member_replaced', $team, [
            'outgoing_id' => $outgoing->id,
            'replacement_id' => $replacement->id,
            'cadre' => $outgoing->cadre->value,
        ]);
        $this->reevaluate($team);

        return $replacement->refresh();
    }

    /**
     * Form teams from the matching pool, hub by hub.
     *
     * @return array<string, mixed>
     */
    public function runMatching(Edition $edition, bool $dryRun): array
    {
        if ($edition->status !== EditionStatus::TeamFormation) {
            throw new RuleViolation('matching_closed', 'Matching runs during the team formation phase.');
        }

        $report = ['dry_run' => $dryRun, 'hubs' => [], 'teams_formed' => 0];

        foreach ($edition->hubs as $hub) {
            $pool = $this->waitingPool($edition->id, $hub->id)->get();
            $result = TeamMatcher::match(
                $pool->map(static fn (Participant $p): array => [
                    'id' => $p->id,
                    'cadre' => $p->cadre->value,
                    'institution' => $p->institution_name,
                ])->all(),
                $hub->remainingCapacity(),
                (int) $edition->min_distinct_institutions,
            );

            $byId = $pool->keyBy('id');
            $teams = [];
            foreach ($result['teams'] as $seats) {
                $members = array_map(static fn (int $id): Participant => $byId[$id], array_values($seats));
                $challenge = $this->majorityChallenge($edition, $members);
                $entry = [
                    'challenge_id' => $challenge->id,
                    'members' => array_map(static fn (Participant $p): array => [
                        'id' => $p->id,
                        'full_name' => $p->full_name,
                        'cadre' => $p->cadre->value,
                        'institution_name' => $p->institution_name,
                    ], $members),
                ];
                if (! $dryRun) {
                    $team = $this->createMatchedTeam($edition, $hub, $challenge, $members);
                    $entry['team_id'] = $team->id;
                    $entry['name'] = $team->name;
                    $entry['invite_code'] = $team->invite_code;
                }
                $teams[] = $entry;
            }

            $unmatched = [];
            foreach ($result['unmatched'] as $id) {
                $cadre = $byId[$id]->cadre->value;
                $unmatched[$cadre] = ($unmatched[$cadre] ?? 0) + 1;
            }

            $report['hubs'][] = [
                'hub' => $hub->slug,
                'pool_size' => $pool->count(),
                'teams' => $teams,
                'unmatched_by_cadre' => $unmatched,
                'stopped_because' => $result['stopped_because'],
            ];
            $report['teams_formed'] += count($teams);
        }

        if (! $dryRun) {
            ActivityLog::record($edition->id, 'admin', null, 'matching.run', null, ['teams_formed' => $report['teams_formed']]);
        }

        return $report;
    }

    /** Teams not ready when building starts stop competing. @return int teams marked incomplete */
    public function closeFormation(Edition $edition): int
    {
        $count = 0;
        $forming = Team::query()->where('edition_id', $edition->id)->where('status', TeamStatus::Forming->value)->get();
        foreach ($forming as $team) {
            $reasons = array_column($this->blockers($team), 'message');
            $team->forceFill([
                'status' => TeamStatus::Incomplete,
                'status_reason' => 'Not ready when the build phase started: '.implode(' ', $reasons),
            ])->save();
            ActivityLog::record($edition->id, 'system', null, 'team.incomplete', $team);
            $count++;
        }

        return $count;
    }

    /** @return Builder<Participant> */
    public function waitingPool(int $editionId, int $hubId)
    {
        return Participant::query()
            ->where('edition_id', $editionId)
            ->where('hub_id', $hubId)
            ->whereNull('team_id')
            ->where('matching_opt_in', true)
            ->where('withdrawn', false)
            ->where('verification_status', 'verified')
            ->orderBy('id');
    }

    private function seat(Team $team, Participant $participant): void
    {
        if ($team->members()->where('cadre', $participant->cadre->value)->exists()) {
            throw new RuleViolation('cadre_taken', "This team already has a {$participant->cadre->value}.");
        }

        try {
            $participant->forceFill(['team_id' => $team->id, 'matching_opt_in' => false])->save();
        } catch (UniqueConstraintViolationException) {
            throw new RuleViolation('cadre_taken', "This team already has a {$participant->cadre->value}.");
        }
    }

    /** @param list<Participant> $members */
    private function createMatchedTeam(Edition $edition, Hub $hub, Challenge $challenge, array $members): Team
    {
        return DB::transaction(function () use ($edition, $hub, $challenge, $members): Team {
            $team = Team::query()->create([
                'edition_id' => $edition->id,
                'challenge_id' => $challenge->id,
                'hub_id' => $hub->id,
                'name' => $this->nextMatchedName($edition, $hub),
                'invite_code' => $this->uniqueInviteCode(),
                'status' => TeamStatus::Forming,
                'formed_by' => 'matched',
                'contact_participant_id' => $members[0]->id,
            ]);
            foreach ($members as $member) {
                $member->forceFill(['team_id' => $team->id, 'matching_opt_in' => false])->save();
            }
            ActivityLog::record($edition->id, 'system', null, 'team.matched', $team);

            return $this->reevaluate($team);
        });
    }

    /** @param list<Participant> $members */
    private function majorityChallenge(Edition $edition, array $members): Challenge
    {
        $challenges = $edition->challenges;
        $votes = [];
        foreach ($members as $member) {
            if ($member->preferred_challenge_id !== null) {
                $votes[$member->preferred_challenge_id] = ($votes[$member->preferred_challenge_id] ?? 0) + 1;
            }
        }
        if ($votes !== []) {
            // Most votes, then lowest challenge id.
            uksort($votes, static fn (int $a, int $b): int => [$votes[$b], $a] <=> [$votes[$a], $b]);
            $winner = $challenges->firstWhere('id', array_key_first($votes));
            if ($winner !== null) {
                return $winner;
            }
        }

        return $challenges->first() ?? throw new RuleViolation('no_challenge', 'This edition has no challenge yet.');
    }

    private function nextMatchedName(Edition $edition, Hub $hub): string
    {
        $n = Team::query()->where('edition_id', $edition->id)->where('hub_id', $hub->id)->count() + 1;
        do {
            $name = sprintf('%s Family %02d', $hub->city, $n++);
        } while (Team::query()->where('edition_id', $edition->id)->where('name', $name)->exists());

        return $name;
    }

    private function resolveChallenge(Edition $edition, ?int $challengeId): Challenge
    {
        if ($challengeId !== null) {
            $challenge = $edition->challenges->firstWhere('id', $challengeId);
            if ($challenge === null) {
                throw new RuleViolation('challenge_invalid', 'That challenge is not part of this edition.');
            }

            return $challenge;
        }

        return $edition->challenges->first() ?? throw new RuleViolation('no_challenge', 'This edition has no challenge yet.');
    }

    private function uniqueInviteCode(): string
    {
        do {
            $code = Tokens::code(8);
        } while (Team::query()->where('invite_code', $code)->exists());

        return $code;
    }

    private function assertFormationOpen(Edition $edition): void
    {
        if (! in_array($edition->status, [EditionStatus::Registration, EditionStatus::TeamFormation], true)) {
            throw new RuleViolation('team_formation_closed', 'Teams can be formed only during registration and team formation.');
        }
    }

    private function assertCanJoinATeam(Participant $participant): void
    {
        if ($participant->team_id !== null) {
            throw new RuleViolation('already_on_team', 'You are already on a team. Leave it first.');
        }
        if ($participant->withdrawn) {
            throw new RuleViolation('withdrawn', 'You have withdrawn from this edition.');
        }
        if ($participant->verification_status === 'rejected') {
            throw new RuleViolation('verification_rejected', 'Your student status could not be verified. Contact the organisers.');
        }
    }
}
