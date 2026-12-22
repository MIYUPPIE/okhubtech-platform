<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Efc;

use App\Efc\ActivityLog;
use App\Efc\EditionStatus;
use App\Efc\Presenter;
use App\Efc\RuleViolation;
use App\Efc\TeamService;
use App\Efc\TeamStatus;
use App\Efc\Tokens;
use App\Models\Efc\Contribution;
use App\Models\Efc\Judge;
use App\Models\Efc\MilestoneSubmission;
use App\Models\Efc\Participant;
use App\Models\Efc\Team;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

final class AdminTeamController
{
    public function __construct(private readonly TeamService $teams) {}

    public function show(Team $team): JsonResponse
    {
        return response()->json(Presenter::team($team, $this->teams) + [
            'contributions' => $team->contributions->map(static fn (Contribution $c): array => Presenter::contribution($c)),
        ]);
    }

    public function verifyParticipant(Request $request, Participant $participant): JsonResponse
    {
        $data = $request->validate([
            'verification_status' => ['required', Rule::in(['pending', 'verified', 'rejected'])],
            'note' => ['nullable', 'string', 'max:1000', 'required_if:verification_status,rejected'],
        ]);

        $team = $participant->team;
        $participant->forceFill([
            'verification_status' => $data['verification_status'],
            'verification_note' => $data['note'] ?? null,
            'team_id' => $data['verification_status'] === 'rejected' ? null : $participant->team_id,
            'matching_opt_in' => $data['verification_status'] === 'rejected' ? false : $participant->matching_opt_in,
        ])->save();
        ActivityLog::record($participant->edition_id, 'admin', null, "participant.{$data['verification_status']}", $participant);

        if ($team !== null) {
            if ($team->members()->doesntExist()) {
                $team->delete();
            } else {
                if ($team->contact_participant_id === $participant->id && $participant->team_id === null) {
                    $team->forceFill(['contact_participant_id' => $team->members()->value('id')])->save();
                }
                $this->teams->reevaluate($team);
            }
        }

        return response()->json(Presenter::self($participant));
    }

    public function reissueParticipantToken(Participant $participant): JsonResponse
    {
        $token = Tokens::issue('efcp');
        $participant->forceFill(['token_hash' => Tokens::hash($token)])->save();
        ActivityLog::record($participant->edition_id, 'admin', null, 'participant.token_reissued', $participant);

        return response()->json(['access_token' => $token]);
    }

    public function reissueJudgeToken(Judge $judge): JsonResponse
    {
        $token = Tokens::issue('efcj');
        $judge->forceFill(['token_hash' => Tokens::hash($token)])->save();
        ActivityLog::record($judge->edition_id, 'admin', null, 'judge.token_reissued', $judge);

        return response()->json(['access_token' => $token]);
    }

    public function replaceMember(Request $request, Team $team): JsonResponse
    {
        $data = $request->validate([
            'outgoing_participant_id' => ['required', 'integer'],
            'replacement_participant_id' => ['nullable', 'integer'],
        ]);
        $outgoing = Participant::query()->findOrFail($data['outgoing_participant_id']);
        $replacement = isset($data['replacement_participant_id'])
            ? Participant::query()->findOrFail($data['replacement_participant_id'])
            : null;

        $joined = $this->teams->replace($team, $outgoing, $replacement);

        return response()->json(['replacement' => Presenter::teammate($joined), 'team' => Presenter::team($team->refresh(), $this->teams)]);
    }

    public function reviewMilestone(Request $request, Team $team, string $key): JsonResponse
    {
        $data = $request->validate([
            'review_status' => ['required', Rule::in(['accepted', 'revision_requested'])],
            'note' => ['nullable', 'string', 'max:3000', 'required_if:review_status,revision_requested'],
        ]);
        if (! in_array($team->edition->status, [EditionStatus::Building, EditionStatus::Judging], true)) {
            throw new RuleViolation('not_building', 'Milestones are reviewed during building and judging.');
        }

        $submission = MilestoneSubmission::query()->where('team_id', $team->id)->where('milestone_key', $key)->firstOrFail();
        $submission->forceFill([
            'review_status' => $data['review_status'],
            'review_note' => $data['note'] ?? null,
            'reviewed_at' => now(),
        ])->save();
        ActivityLog::record($team->edition_id, 'admin', null, 'milestone.reviewed', $submission, ['milestone' => $key, 'result' => $data['review_status']]);

        return response()->json(Presenter::milestone($submission));
    }

    /** Result of the live technical test on demo day. */
    public function demo(Request $request, Team $team): JsonResponse
    {
        $data = $request->validate([
            'working_demo' => ['required', 'boolean'],
            'notes' => ['nullable', 'string', 'max:3000'],
        ]);
        $this->assertJudging($team);
        $team->forceFill(['working_demo' => $data['working_demo'], 'demo_notes' => $data['notes'] ?? null])->save();
        ActivityLog::record($team->edition_id, 'admin', null, 'team.demo_tested', $team, ['working' => (bool) $data['working_demo']]);

        return response()->json(['working_demo' => $team->working_demo]);
    }

    /** Organisers inspected a safety flag raised by a judge. */
    public function safety(Request $request, Team $team): JsonResponse
    {
        $data = $request->validate(['safety_cleared' => ['required', 'boolean']]);
        $this->assertJudging($team);
        $team->forceFill(['safety_cleared' => $data['safety_cleared']])->save();
        ActivityLog::record($team->edition_id, 'admin', null, 'team.safety_reviewed', $team, ['cleared' => (bool) $data['safety_cleared']]);

        return response()->json(['safety_cleared' => $team->safety_cleared]);
    }

    public function status(Request $request, Team $team): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in([TeamStatus::Withdrawn->value, TeamStatus::Disqualified->value])],
            'reason' => ['required', 'string', 'max:1000'],
        ]);
        if ($team->edition->status === EditionStatus::Completed) {
            throw new RuleViolation('edition_completed', 'Results are already published.');
        }
        $team->forceFill(['status' => $data['status'], 'status_reason' => $data['reason']])->save();
        ActivityLog::record($team->edition_id, 'admin', null, "team.{$data['status']}", $team, ['reason' => $data['reason']]);

        return response()->json(Presenter::team($team, $this->teams));
    }

    public function incubation(Request $request, Team $team): JsonResponse
    {
        $data = $request->validate(['selected' => ['required', 'boolean']]);
        $team->forceFill(['incubation_selected' => $data['selected']])->save();
        ActivityLog::record($team->edition_id, 'admin', null, 'team.incubation', $team, ['selected' => (bool) $data['selected']]);

        return response()->json(['incubation_selected' => $team->incubation_selected]);
    }

    /** Remove a contribution found to be false. */
    public function deleteContribution(Contribution $contribution): JsonResponse
    {
        $editionId = $contribution->team->edition_id;
        $contribution->delete();
        ActivityLog::record($editionId, 'admin', null, 'contribution.removed', null, ['contribution_id' => $contribution->id]);

        return response()->json(['deleted' => true]);
    }

    private function assertJudging(Team $team): void
    {
        if ($team->edition->status !== EditionStatus::Judging) {
            throw new RuleViolation('not_judging', 'This is recorded during judging.');
        }
    }
}
