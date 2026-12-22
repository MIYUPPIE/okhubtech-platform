<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Efc;

use App\Efc\ActivityLog;
use App\Efc\EditionStatus;
use App\Efc\Presenter;
use App\Efc\RuleViolation;
use App\Efc\TeamService;
use App\Models\Efc\Contribution;
use App\Models\Efc\MilestoneSubmission;
use App\Models\Efc\Participant;
use App\Models\Efc\Team;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Build phase: every member logs their own work, teammates verify it,
 * the team submits milestones and a final submission.
 */
final class BuildController
{
    public function __construct(private readonly TeamService $teams) {}

    public function contributions(Request $request): JsonResponse
    {
        $team = $this->activeTeam($request);

        return response()->json($team->contributions->map(static fn (Contribution $c): array => Presenter::contribution($c)));
    }

    public function logContribution(Request $request): JsonResponse
    {
        $p = $this->participant($request);
        $team = $this->buildingTeam($request);
        $edition = $team->edition;

        $data = $request->validate([
            'category' => ['required', Rule::in(array_keys(config('efc.contribution_categories')))],
            'title' => ['required', 'string', 'min:3', 'max:120'],
            'description' => ['required', 'string', 'min:20', 'max:3000'],
            'evidence_url' => ['required', 'url:https,http', 'max:500'],
            'hours' => ['required', 'numeric', 'min:0.5', 'max:'.(int) $edition->max_hours_per_contribution],
            'worked_on' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
        ]);

        $contribution = Contribution::query()->create([
            ...$data,
            'team_id' => $team->id,
            'participant_id' => $p->id,
        ]);
        ActivityLog::record($team->edition_id, 'participant', $p->id, 'contribution.logged', $contribution, [
            'category' => $data['category'],
            'hours' => (float) $data['hours'],
        ]);

        return response()->json(Presenter::contribution($contribution->refresh()), 201);
    }

    public function verifyContribution(Request $request, int $contribution): JsonResponse
    {
        $p = $this->participant($request);
        $team = $this->buildingTeam($request);

        $record = Contribution::query()->where('team_id', $team->id)->findOrFail($contribution);
        if ($record->participant_id === $p->id) {
            throw new RuleViolation('self_verification', 'A teammate must verify your contribution, not you.');
        }
        if ($record->verified_at !== null) {
            throw new RuleViolation('already_verified', 'This contribution is already verified.');
        }

        $record->forceFill(['verified_by_participant_id' => $p->id, 'verified_at' => now()])->save();
        ActivityLog::record($team->edition_id, 'participant', $p->id, 'contribution.verified', $record);

        return response()->json(Presenter::contribution($record));
    }

    public function submitMilestone(Request $request, string $key): JsonResponse
    {
        $p = $this->participant($request);
        $team = $this->buildingTeam($request);
        if (! in_array($key, $team->edition->milestoneKeys(), true)) {
            abort(404);
        }

        $data = $request->validate([
            'evidence_url' => ['required', 'url:https,http', 'max:500'],
            'notes' => ['nullable', 'string', 'max:3000'],
        ]);

        $existing = MilestoneSubmission::query()->where('team_id', $team->id)->where('milestone_key', $key)->first();
        if ($existing?->review_status === 'accepted') {
            throw new RuleViolation('milestone_accepted', 'This milestone is already accepted.');
        }

        $submission = MilestoneSubmission::query()->updateOrCreate(
            ['team_id' => $team->id, 'milestone_key' => $key],
            [
                ...$data,
                'submitted_by_participant_id' => $p->id,
                'submitted_at' => now(),
                'review_status' => 'pending',
                'review_note' => null,
                'reviewed_at' => null,
            ],
        );
        ActivityLog::record($team->edition_id, 'participant', $p->id, 'milestone.submitted', $submission, ['milestone' => $key]);

        return response()->json(Presenter::milestone($submission), $existing ? 200 : 201);
    }

    public function finalSubmission(Request $request): JsonResponse
    {
        $p = $this->participant($request);
        $team = $this->buildingTeam($request);

        $data = $request->validate([
            'final_summary' => ['required', 'string', 'min:100', 'max:8000'],
            'bom_cost_ngn' => ['required', 'integer', 'min:0', 'max:100000000'],
            'local_content_percent' => ['required', 'integer', 'min:0', 'max:100'],
            'demo_video_url' => ['required', 'url:https,http', 'max:500'],
            'repository_url' => ['nullable', 'url:https,http', 'max:500'],
        ]);

        $team->forceFill([...$data, 'final_submitted_at' => now()])->save();
        ActivityLog::record($team->edition_id, 'participant', $p->id, 'team.final_submitted', $team, [
            'bom_cost_ngn' => $data['bom_cost_ngn'],
        ]);

        return response()->json(Presenter::team($team->refresh(), $this->teams));
    }

    private function participant(Request $request): Participant
    {
        /** @var Participant $p */
        $p = $request->attributes->get('efc_participant');

        return $p;
    }

    private function activeTeam(Request $request): Team
    {
        $team = $this->participant($request)->team;
        if ($team === null) {
            throw new RuleViolation('no_team', 'You are not on a team.', [], 404);
        }
        if (! $team->status->isActive()) {
            throw new RuleViolation('team_not_competing', "Your team is {$team->status->value}.");
        }

        return $team;
    }

    private function buildingTeam(Request $request): Team
    {
        $team = $this->activeTeam($request);
        if ($team->edition->status !== EditionStatus::Building) {
            throw new RuleViolation('not_building', 'This is open only during the build phase.');
        }

        return $team;
    }
}
