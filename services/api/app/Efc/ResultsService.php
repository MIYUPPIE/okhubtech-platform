<?php

declare(strict_types=1);

namespace App\Efc;

use App\Models\Efc\Award;
use App\Models\Efc\Certificate;
use App\Models\Efc\Contribution;
use App\Models\Efc\Edition;
use App\Models\Efc\Participant;
use App\Models\Efc\Score;
use App\Models\Efc\Team;
use Illuminate\Support\Facades\DB;

final class ResultsService
{
    /**
     * Live standings for every competing (confirmed) team.
     *
     * @return list<array<string, mixed>>
     */
    public function standings(Edition $edition): array
    {
        $teams = Team::query()
            ->where('edition_id', $edition->id)
            ->where('status', TeamStatus::Confirmed->value)
            ->with(['members', 'scores', 'vivas', 'challenge', 'milestoneSubmissions'])
            ->orderBy('id')
            ->get();

        $required = $edition->milestoneKeys();
        $input = [];
        foreach ($teams as $team) {
            $verified = Contribution::query()
                ->toBase()
                ->where('team_id', $team->id)
                ->whereNotNull('verified_at')
                ->selectRaw('participant_id, COUNT(*) as n, SUM(hours) as h')
                ->groupBy('participant_id')
                ->get()
                ->keyBy('participant_id');

            $accepted = $team->milestoneSubmissions->where('review_status', 'accepted')->pluck('milestone_key')->all();

            $input[] = [
                'team_id' => $team->id,
                'name' => $team->name,
                'final_submitted' => $team->final_submitted_at !== null,
                'final_submitted_at' => $team->final_submitted_at?->format('Y-m-d H:i:s.u'),
                'milestones_complete' => array_diff($required, $accepted) === [],
                'working_demo' => $team->working_demo,
                'safety_cleared' => $team->safety_cleared,
                'bom_cost' => $team->bom_cost_ngn,
                'budget_cap' => $team->challenge->budget_cap_ngn,
                'scores' => $team->scores->map(static fn (Score $s): array => [
                    'functionality' => $s->functionality,
                    'innovation' => $s->innovation,
                    'technical_quality' => $s->technical_quality,
                    'collaboration' => $s->collaboration,
                    'affordability' => $s->affordability,
                    'scalability' => $s->scalability,
                    'safety_concern' => $s->safety_concern,
                ])->all(),
                'members' => $team->members->map(static fn (Participant $m): array => [
                    'participant_id' => $m->id,
                    'full_name' => $m->full_name,
                    'cadre' => $m->cadre->value,
                    'verified_hours' => (float) ($verified[$m->id]->h ?? 0),
                    'verified_contributions' => (int) ($verified[$m->id]->n ?? 0),
                    'vivas' => $team->vivas->where('participant_id', $m->id)->pluck('score')->map('floatval')->values()->all(),
                ])->all(),
            ];
        }

        return Scoring::standings($input, $edition->scoringSettings());
    }

    /**
     * Freeze results: awards, certificates, status "completed". One-way.
     *
     * @return array{awards:int, certificates:int}
     */
    public function publish(Edition $edition): array
    {
        if ($edition->status !== EditionStatus::Judging) {
            throw new RuleViolation('not_judging', 'Results can be published only at the end of judging.');
        }

        $standings = $this->standings($edition);
        $pending = array_values(array_filter($standings, static fn (array $r): bool => $r['pending']));
        if ($pending !== []) {
            throw new RuleViolation('judging_incomplete', 'Some teams do not have enough judges\' scores yet.', [
                'teams' => array_map(static fn (array $r): array => ['team_id' => $r['team_id'], 'name' => $r['name'], 'judge_count' => $r['judge_count']], $pending),
            ]);
        }

        $awards = Scoring::awards($standings);
        $issuedAt = now();

        $certificates = DB::transaction(function () use ($edition, $standings, $awards, $issuedAt): int {
            $count = 0;
            foreach ($awards as $award) {
                Award::query()->create([
                    'edition_id' => $edition->id,
                    'award_key' => $award['award'],
                    'team_id' => $award['team_id'],
                    'participant_id' => $award['participant_id'],
                    'basis' => round($award['basis'], 2),
                ]);
            }

            foreach ($standings as $row) {
                $completed = $row['final_submitted'] && $row['working_demo'] === true;
                foreach ($row['members'] as $member) {
                    $kinds = [['participation', null]];
                    if ($completed) {
                        $kinds[] = ['completion', null];
                    }
                    foreach ($awards as $award) {
                        $mine = $award['participant_id'] === null
                            ? $award['team_id'] === $row['team_id']
                            : $award['participant_id'] === $member['participant_id'];
                        if ($mine) {
                            $kinds[] = ['award', $award['award']];
                        }
                    }
                    foreach ($kinds as [$kind, $awardKey]) {
                        Certificate::query()->create([
                            'edition_id' => $edition->id,
                            'participant_id' => $member['participant_id'],
                            'team_id' => $row['team_id'],
                            'kind' => $kind,
                            'award_key' => $awardKey,
                            'code' => $this->certificateCode($edition),
                            'issued_at' => $issuedAt,
                        ]);
                        $count++;
                    }
                }
            }

            $edition->forceFill([
                'status' => EditionStatus::Completed,
                'results_published_at' => $issuedAt,
            ])->save();

            return $count;
        });

        ActivityLog::record($edition->id, 'admin', null, 'results.published', $edition, [
            'awards' => count($awards),
            'certificates' => $certificates,
        ]);

        return ['awards' => count($awards), 'certificates' => $certificates];
    }

    /**
     * "EFC27" for the 2027 competition. The year is the competition's own,
     * not the day the record was created: an edition set up in December 2026
     * for a 2027 finale must issue EFC27 certificates.
     */
    public static function certificatePrefix(Edition $edition): string
    {
        $date = $edition->finale_at ?? $edition->demo_day_at ?? $edition->build_starts_at ?? now();

        return 'EFC'.$date->format('y');
    }

    private function certificateCode(Edition $edition): string
    {
        $prefix = self::certificatePrefix($edition);
        do {
            $code = $prefix.'-'.Tokens::code(4).'-'.Tokens::code(4);
        } while (Certificate::query()->where('code', $code)->exists());

        return $code;
    }
}
