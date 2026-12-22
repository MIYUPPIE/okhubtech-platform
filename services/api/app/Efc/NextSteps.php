<?php

declare(strict_types=1);

namespace App\Efc;

use App\Models\Efc\Contribution;
use App\Models\Efc\Participant;

/**
 * The checklist a student sees: what they must do next, in order.
 */
final class NextSteps
{
    /** @return list<array{code:string, message:string}> */
    public static function for(Participant $p, TeamService $teams): array
    {
        $edition = $p->edition;
        $status = $edition->status;
        $steps = [];

        if ($p->withdrawn) {
            return [['code' => 'withdrawn', 'message' => 'You have withdrawn from this edition.']];
        }
        if ($p->verification_status === 'pending') {
            $steps[] = ['code' => 'await_verification', 'message' => 'The organisers are checking your proof of study.'];
        } elseif ($p->verification_status === 'rejected') {
            return [['code' => 'verification_rejected', 'message' => 'Your proof of study was not accepted: '.($p->verification_note ?: 'contact the organisers.')]];
        }
        if ($p->charter_accepted_at === null) {
            $steps[] = ['code' => 'sign_charter', 'message' => 'Read and sign the team charter.'];
        }

        $forming = in_array($status, [EditionStatus::Registration, EditionStatus::TeamFormation], true);
        if ($p->team_id === null) {
            if ($forming && ! $p->matching_opt_in) {
                $steps[] = ['code' => 'find_team', 'message' => 'Create a team, join one with an invite code, or enter the matching pool.'];
            } elseif ($forming) {
                $steps[] = ['code' => 'await_matching', 'message' => 'You are in the matching pool. Organisers form teams at the start of team formation.'];
            }

            return $steps;
        }

        $team = $p->team;
        if ($forming) {
            foreach ($teams->blockers($team) as $blocker) {
                if ($blocker['code'] !== 'charter_pending' || ! str_starts_with($blocker['message'], $p->full_name)) {
                    $steps[] = ['code' => "team_{$blocker['code']}", 'message' => $blocker['message']];
                }
            }
        }

        if ($status === EditionStatus::Building && $team->status->isActive()) {
            $verified = Contribution::query()->where('participant_id', $p->id)->whereNotNull('verified_at')->count();
            $needed = (int) $edition->min_verified_contributions;
            if ($verified < $needed) {
                $steps[] = ['code' => 'log_contributions', 'message' => "Log your work: you have {$verified} of {$needed} verified contributions."];
            }
            $unverified = Contribution::query()
                ->where('team_id', $team->id)
                ->where('participant_id', '!=', $p->id)
                ->whereNull('verified_at')
                ->count();
            if ($unverified > 0) {
                $steps[] = ['code' => 'verify_teammates', 'message' => "{$unverified} teammate contribution(s) are waiting for verification."];
            }
            $accepted = $team->milestoneSubmissions()->where('review_status', 'accepted')->pluck('milestone_key')->all();
            $open = array_values(array_diff($edition->milestoneKeys(), $accepted));
            if ($open !== []) {
                $steps[] = ['code' => 'milestones', 'message' => 'Milestones still to be accepted: '.implode(', ', $open).'.'];
            }
            if ($team->final_submitted_at === null) {
                $steps[] = ['code' => 'final_submission', 'message' => 'Make the final submission before demo day.'];
            }
        }
        if ($status === EditionStatus::Judging) {
            $steps[] = ['code' => 'demo_day', 'message' => 'Demo day: every member explains and demonstrates their own contribution.'];
        }

        return $steps;
    }
}
