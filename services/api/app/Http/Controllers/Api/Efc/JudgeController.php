<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Efc;

use App\Efc\ActivityLog;
use App\Efc\EditionStatus;
use App\Efc\Institution;
use App\Efc\RuleViolation;
use App\Efc\Scoring;
use App\Efc\TeamStatus;
use App\Models\Efc\Judge;
use App\Models\Efc\Participant;
use App\Models\Efc\Score;
use App\Models\Efc\Team;
use App\Models\Efc\Viva;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Demo day. Judges score each team on the rubric and hold a short viva
 * with every member, who must explain and demonstrate their own work.
 */
final class JudgeController
{
    public function teams(Request $request): JsonResponse
    {
        $judge = $this->judge($request);
        $teams = Team::query()
            ->where('edition_id', $judge->edition_id)
            ->where('status', TeamStatus::Confirmed->value)
            ->with(['members', 'challenge'])
            ->orderBy('id')
            ->get();

        $scores = Score::query()->where('judge_id', $judge->id)->get()->keyBy('team_id');
        $vivas = Viva::query()->where('judge_id', $judge->id)->get()->groupBy('team_id');

        return response()->json($teams->map(fn (Team $t): array => [
            'id' => $t->id,
            'name' => $t->name,
            'challenge' => $t->challenge->title,
            'conflict_of_interest' => $this->conflicted($judge, $t),
            'scored' => $scores->has($t->id),
            // This judge's own marks, so reopening a team edits them instead of resetting.
            'my_score' => $scores->has($t->id)
                ? $scores[$t->id]->only([...Scoring::CRITERIA, 'safety_concern', 'notes'])
                : null,
            'my_vivas' => ($vivas[$t->id] ?? collect())->map(static fn (Viva $v): array => [
                'participant_id' => $v->participant_id,
                'score' => $v->score,
                'notes' => $v->notes,
            ])->values()->all(),
            'final_summary' => $t->final_summary,
            'bom_cost_ngn' => $t->bom_cost_ngn,
            'budget_cap_ngn' => $t->challenge->budget_cap_ngn,
            'local_content_percent' => $t->local_content_percent,
            'demo_video_url' => $t->demo_video_url,
            'repository_url' => $t->repository_url,
            'members' => $t->members->map(static fn (Participant $m): array => [
                'id' => $m->id,
                'full_name' => $m->full_name,
                'cadre' => $m->cadre->value,
                'institution_name' => $m->institution_name,
            ])->all(),
        ]));
    }

    public function score(Request $request, Team $team): JsonResponse
    {
        $judge = $this->judge($request);
        $this->assertCanJudge($judge, $team);

        $rules = ['safety_concern' => ['required', 'boolean'], 'notes' => ['nullable', 'string', 'max:3000']];
        foreach (Scoring::CRITERIA as $criterion) {
            $rules[$criterion] = ['required', 'numeric', 'min:0', 'max:10'];
        }
        $data = $request->validate($rules);

        $score = Score::query()->updateOrCreate(
            ['judge_id' => $judge->id, 'team_id' => $team->id],
            $data,
        );
        ActivityLog::record($team->edition_id, 'judge', $judge->id, 'judging.scored', $team, ['safety_concern' => (bool) $data['safety_concern']]);

        return response()->json($score->only([...Scoring::CRITERIA, 'safety_concern', 'notes']));
    }

    public function viva(Request $request, Team $team): JsonResponse
    {
        $judge = $this->judge($request);
        $this->assertCanJudge($judge, $team);

        $data = $request->validate([
            'vivas' => ['required', 'array', 'min:1', 'max:4'],
            'vivas.*.participant_id' => ['required', 'integer'],
            'vivas.*.score' => ['required', 'numeric', 'min:0', 'max:10'],
            'vivas.*.notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $memberIds = $team->members()->pluck('id')->all();
        foreach ($data['vivas'] as $viva) {
            if (! in_array((int) $viva['participant_id'], $memberIds, true)) {
                throw new RuleViolation('not_a_member', "Participant {$viva['participant_id']} is not on this team.");
            }
        }
        foreach ($data['vivas'] as $viva) {
            Viva::query()->updateOrCreate(
                ['judge_id' => $judge->id, 'participant_id' => (int) $viva['participant_id']],
                ['team_id' => $team->id, 'score' => $viva['score'], 'notes' => $viva['notes'] ?? null],
            );
        }
        ActivityLog::record($team->edition_id, 'judge', $judge->id, 'judging.viva', $team, ['members' => count($data['vivas'])]);

        return response()->json(['recorded' => count($data['vivas'])]);
    }

    private function judge(Request $request): Judge
    {
        /** @var Judge $judge */
        $judge = $request->attributes->get('efc_judge');

        return $judge;
    }

    private function assertCanJudge(Judge $judge, Team $team): void
    {
        if ($team->edition_id !== $judge->edition_id) {
            abort(404);
        }
        if ($team->edition->status !== EditionStatus::Judging) {
            throw new RuleViolation('not_judging', 'Scoring is open only during judging.');
        }
        if ($team->status !== TeamStatus::Confirmed) {
            throw new RuleViolation('team_not_competing', 'This team is not competing.');
        }
        if ($this->conflicted($judge, $team)) {
            throw new RuleViolation('conflict_of_interest', 'You share an institution with a member of this team, so another judge must score it.', [], 403);
        }
    }

    private function conflicted(Judge $judge, Team $team): bool
    {
        $affiliation = Institution::normalize($judge->affiliation);
        if ($affiliation === '') {
            return false;
        }

        return $team->members->contains(static fn (Participant $m): bool => Institution::normalize($m->institution_name) === $affiliation);
    }
}
