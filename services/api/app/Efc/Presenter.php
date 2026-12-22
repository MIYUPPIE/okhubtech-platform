<?php

declare(strict_types=1);

namespace App\Efc;

use App\Models\Efc\Certificate;
use App\Models\Efc\Challenge;
use App\Models\Efc\Contribution;
use App\Models\Efc\Edition;
use App\Models\Efc\Hub;
use App\Models\Efc\MilestoneSubmission;
use App\Models\Efc\Participant;
use App\Models\Efc\Team;

/**
 * Shapes records for each audience. Nothing here reaches the public that
 * a student would not want public: no dates of birth, guardians, phones
 * or emails outside the student's own team.
 */
final class Presenter
{
    /** @return array<string, mixed> */
    public static function edition(Edition $edition): array
    {
        $byCadre = Participant::query()
            ->where('edition_id', $edition->id)
            ->where('withdrawn', false)
            ->where('verification_status', '!=', 'rejected')
            ->toBase()
            ->selectRaw('cadre, COUNT(*) as n')
            ->groupBy('cadre')
            ->pluck('n', 'cadre');
        $registrations = [];
        foreach (Cadre::values() as $cadre) {
            $registrations[$cadre] = (int) ($byCadre[$cadre] ?? 0);
        }
        $fewest = min($registrations);

        return [
            'slug' => $edition->slug,
            'name' => $edition->name,
            'tagline' => $edition->tagline,
            'summary' => $edition->summary,
            'status' => $edition->status->value,
            'registration_open' => self::registrationOpen($edition),
            'schedule' => [
                'registration_opens_at' => $edition->registration_opens_at?->toIso8601String(),
                'registration_closes_at' => $edition->registration_closes_at?->toIso8601String(),
                'build_starts_at' => $edition->build_starts_at?->toIso8601String(),
                'demo_day_at' => $edition->demo_day_at?->toIso8601String(),
                'finale_at' => $edition->finale_at?->toIso8601String(),
            ],
            'rules' => [
                'team_size' => count(Cadre::cases()),
                'min_age' => (int) $edition->min_age,
                'max_age' => (int) $edition->max_age,
                'guardian_consent_under' => (int) $edition->guardian_consent_under,
                'min_distinct_institutions' => (int) $edition->min_distinct_institutions,
                'min_verified_contributions' => (int) $edition->min_verified_contributions,
                'max_hours_per_contribution' => (int) $edition->max_hours_per_contribution,
                'viva_pass_mark' => (float) $edition->viva_pass_mark,
                'min_judges_per_team' => (int) $edition->min_judges_per_team,
            ],
            'cadres' => config('efc.cadres'),
            'programmes' => config('efc.programmes'),
            'institution_types' => config('efc.institution_types'),
            'study_statuses' => config('efc.study_statuses'),
            'contribution_categories' => config('efc.contribution_categories'),
            'rubric' => $edition->rubric,
            'milestones' => $edition->milestones,
            'awards' => config('efc.awards'),
            'charter' => ['version' => config('efc.charter_version'), 'terms' => config('efc.charter')],
            'challenges' => $edition->challenges->map(static fn (Challenge $c): array => self::challenge($c))->all(),
            'hubs' => $edition->hubs->map(static fn (Hub $h): array => [
                'id' => $h->id,
                'slug' => $h->slug,
                'name' => $h->name,
                'city' => $h->city,
                'state' => $h->state,
                'address' => $h->address,
                'team_capacity' => $h->team_capacity,
                'team_places_left' => $h->remainingCapacity(),
            ])->all(),
            'registrations_by_cadre' => $registrations,
            'most_needed_cadres' => array_keys(array_filter($registrations, static fn (int $n): bool => $n === $fewest)),
            'results_published_at' => $edition->results_published_at?->toIso8601String(),
        ];
    }

    public static function registrationOpen(Edition $edition): bool
    {
        if ($edition->status !== EditionStatus::Registration) {
            return false;
        }
        $now = now();
        if ($edition->registration_opens_at !== null && $now->lt($edition->registration_opens_at)) {
            return false;
        }

        return $edition->registration_closes_at === null || $now->lte($edition->registration_closes_at);
    }

    /** @return array<string, mixed> */
    public static function challenge(Challenge $c): array
    {
        return [
            'id' => $c->id,
            'slug' => $c->slug,
            'title' => $c->title,
            'problem' => $c->problem,
            'brief' => $c->brief,
            'requirements' => $c->requirements ?? [],
            'sponsor_name' => $c->sponsor_name,
            'budget_cap_ngn' => $c->budget_cap_ngn,
        ];
    }

    /** The student's own record. @return array<string, mixed> */
    public static function self(Participant $p): array
    {
        return [
            'id' => $p->id,
            'full_name' => $p->full_name,
            'email' => $p->email,
            'phone' => $p->phone,
            'cadre' => $p->cadre->value,
            'date_of_birth' => $p->date_of_birth?->format('Y-m-d'),
            'gender' => $p->gender,
            'state_of_residence' => $p->state_of_residence,
            'institution_type' => $p->institution_type,
            'institution_name' => $p->institution_name,
            'programme' => $p->programme,
            'course_of_study' => $p->course_of_study,
            'level' => $p->level,
            'study_status' => $p->study_status,
            'completion_year' => $p->completion_year,
            'hub_id' => $p->hub_id,
            'preferred_challenge_id' => $p->preferred_challenge_id,
            'skills' => $p->skills ?? [],
            'matching_opt_in' => $p->matching_opt_in,
            'verification_status' => $p->verification_status,
            'verification_note' => $p->verification_note,
            'charter_accepted_at' => $p->charter_accepted_at?->toIso8601String(),
            'withdrawn' => $p->withdrawn,
            'team_id' => $p->team_id,
        ];
    }

    /** What teammates see of each other. @return array<string, mixed> */
    public static function teammate(Participant $p): array
    {
        return [
            'id' => $p->id,
            'full_name' => $p->full_name,
            'cadre' => $p->cadre->value,
            'responsibility' => config("efc.cadres.{$p->cadre->value}.responsibility"),
            'institution_name' => $p->institution_name,
            'programme' => $p->programme,
            'level' => $p->level,
            'skills' => $p->skills ?? [],
            'email' => $p->email,
            'phone' => $p->phone,
            'verification_status' => $p->verification_status,
            'charter_signed' => $p->charter_accepted_at !== null,
        ];
    }

    /** @return array<string, mixed> */
    public static function team(Team $team, TeamService $teams): array
    {
        $team->loadMissing(['members', 'challenge', 'hub', 'edition', 'milestoneSubmissions', 'contributions']);
        $submissions = $team->milestoneSubmissions->keyBy('milestone_key');
        $verifiedHours = [];
        $verifiedCount = [];
        foreach ($team->contributions as $c) {
            if ($c->verified_at !== null) {
                $verifiedHours[$c->participant_id] = ($verifiedHours[$c->participant_id] ?? 0) + $c->hours;
                $verifiedCount[$c->participant_id] = ($verifiedCount[$c->participant_id] ?? 0) + 1;
            }
        }
        $seatHours = [];
        foreach (Cadre::values() as $cadre) {
            $member = $team->members->first(static fn (Participant $m): bool => $m->cadre->value === $cadre);
            $seatHours[] = $member ? (float) ($verifiedHours[$member->id] ?? 0) : 0.0;
        }

        return [
            'id' => $team->id,
            'name' => $team->name,
            'status' => $team->status->value,
            'status_reason' => $team->status_reason,
            'formed_by' => $team->formed_by,
            'invite_code' => $team->invite_code,
            'contact_participant_id' => $team->contact_participant_id,
            'challenge' => self::challenge($team->challenge),
            'hub' => ['id' => $team->hub->id, 'name' => $team->hub->name, 'city' => $team->hub->city],
            'members' => $team->members->map(static fn (Participant $m): array => self::teammate($m) + [
                'verified_contributions' => $verifiedCount[$m->id] ?? 0,
                'verified_hours' => round((float) ($verifiedHours[$m->id] ?? 0), 2),
            ])->all(),
            'open_seats' => array_values(array_diff(Cadre::values(), $team->members->map(static fn (Participant $m): string => $m->cadre->value)->all())),
            'blockers' => $team->status->isActive() ? $teams->blockers($team) : [],
            'balance_index' => round(Scoring::balanceIndex($seatHours), 4),
            'milestones' => array_map(static function (array $m) use ($submissions): array {
                $s = $submissions[$m['key']] ?? null;

                return $m + ['submission' => $s ? self::milestone($s) : null];
            }, $team->edition->milestones),
            'final_submission' => [
                'summary' => $team->final_summary,
                'bom_cost_ngn' => $team->bom_cost_ngn,
                'local_content_percent' => $team->local_content_percent,
                'demo_video_url' => $team->demo_video_url,
                'repository_url' => $team->repository_url,
                'submitted_at' => $team->final_submitted_at?->toIso8601String(),
            ],
            'working_demo' => $team->working_demo,
            'incubation_selected' => $team->incubation_selected,
        ];
    }

    /** @return array<string, mixed> */
    public static function milestone(MilestoneSubmission $s): array
    {
        return [
            'evidence_url' => $s->evidence_url,
            'notes' => $s->notes,
            'submitted_at' => $s->submitted_at?->toIso8601String(),
            'review_status' => $s->review_status,
            'review_note' => $s->review_note,
            'reviewed_at' => $s->reviewed_at?->toIso8601String(),
        ];
    }

    /** @return array<string, mixed> */
    public static function contribution(Contribution $c): array
    {
        return [
            'id' => $c->id,
            'participant_id' => $c->participant_id,
            'category' => $c->category,
            'title' => $c->title,
            'description' => $c->description,
            'evidence_url' => $c->evidence_url,
            'hours' => $c->hours,
            'worked_on' => $c->worked_on?->format('Y-m-d'),
            'verified_by_participant_id' => $c->verified_by_participant_id,
            'verified_at' => $c->verified_at?->toIso8601String(),
        ];
    }

    /** @return array<string, mixed> */
    public static function certificate(Certificate $c): array
    {
        $c->loadMissing(['participant', 'team', 'edition']);

        return [
            'code' => $c->code,
            'kind' => $c->kind,
            'award' => $c->award_key ? config("efc.awards.{$c->award_key}") : null,
            'award_key' => $c->award_key,
            'full_name' => $c->participant->full_name,
            'cadre' => $c->participant->cadre->value,
            'institution_name' => $c->participant->institution_name,
            'team' => $c->team->name,
            'edition' => $c->edition->name,
            'issued_at' => $c->issued_at->toIso8601String(),
        ];
    }
}
