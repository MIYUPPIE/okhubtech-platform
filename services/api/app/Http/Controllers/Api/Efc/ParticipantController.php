<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Efc;

use App\Efc\ActivityLog;
use App\Efc\EditionStatus;
use App\Efc\NextSteps;
use App\Efc\Presenter;
use App\Efc\RuleViolation;
use App\Efc\TeamService;
use App\Models\Efc\Certificate;
use App\Models\Efc\Participant;
use App\Models\Efc\Team;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

final class ParticipantController
{
    public function __construct(private readonly TeamService $teams) {}

    public function me(Request $request): JsonResponse
    {
        $p = $this->participant($request);

        return response()->json([
            'participant' => Presenter::self($p),
            'edition' => ['slug' => $p->edition->slug, 'name' => $p->edition->name, 'status' => $p->edition->status->value],
            'team' => $p->team ? Presenter::team($p->team, $this->teams) : null,
            'next_steps' => NextSteps::for($p, $this->teams),
            'certificates' => Certificate::query()->where('participant_id', $p->id)->orderBy('id')->get()
                ->map(static fn (Certificate $c): array => Presenter::certificate($c)),
        ]);
    }

    public function acceptCharter(Request $request): JsonResponse
    {
        $p = $this->participant($request);
        $request->validate(['accept' => ['required', 'accepted']]);

        if ($p->charter_accepted_at === null) {
            $p->forceFill(['charter_accepted_at' => now(), 'charter_version' => config('efc.charter_version')])->save();
            ActivityLog::record($p->edition_id, 'participant', $p->id, 'participant.charter_signed', $p);
            if ($p->team) {
                $this->teams->reevaluate($p->team);
            }
        }

        return response()->json(['charter_accepted_at' => $p->charter_accepted_at->toIso8601String()]);
    }

    public function matching(Request $request): JsonResponse
    {
        $p = $this->participant($request);
        $data = $request->validate(['opt_in' => ['required', 'boolean']]);

        if (! in_array($p->edition->status, [EditionStatus::Registration, EditionStatus::TeamFormation], true)) {
            throw new RuleViolation('team_formation_closed', 'The matching pool is closed.');
        }
        if ($p->team_id !== null && $data['opt_in']) {
            throw new RuleViolation('already_on_team', 'You are already on a team.');
        }

        $p->forceFill(['matching_opt_in' => (bool) $data['opt_in']])->save();
        ActivityLog::record($p->edition_id, 'participant', $p->id, $data['opt_in'] ? 'matching.joined' : 'matching.left', $p);

        return response()->json(['matching_opt_in' => $p->matching_opt_in]);
    }

    public function createTeam(Request $request): JsonResponse
    {
        $p = $this->participant($request);
        $data = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:60', Rule::unique('efc_teams', 'name')->where('edition_id', $p->edition_id)],
            'challenge_id' => ['nullable', 'integer'],
        ]);

        $team = $this->teams->create($p, trim($data['name']), isset($data['challenge_id']) ? (int) $data['challenge_id'] : null);

        return response()->json(Presenter::team($team, $this->teams), 201);
    }

    public function joinTeam(Request $request): JsonResponse
    {
        $p = $this->participant($request);
        $data = $request->validate(['invite_code' => ['required', 'string', 'max:12']]);

        $team = $this->teams->join($p, $data['invite_code']);

        return response()->json(Presenter::team($team, $this->teams));
    }

    public function leaveTeam(Request $request): JsonResponse
    {
        $this->teams->leave($this->participant($request));

        return response()->json(['left' => true]);
    }

    public function team(Request $request): JsonResponse
    {
        return response()->json(Presenter::team($this->ownTeam($request), $this->teams));
    }

    public function renameTeam(Request $request): JsonResponse
    {
        $team = $this->ownTeam($request);
        if (! in_array($team->edition->status, [EditionStatus::Registration, EditionStatus::TeamFormation], true)) {
            throw new RuleViolation('team_formation_closed', 'Team names are fixed once building starts.');
        }
        $data = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:60', Rule::unique('efc_teams', 'name')->where('edition_id', $team->edition_id)->ignore($team->id)],
        ]);
        $team->forceFill(['name' => trim($data['name'])])->save();

        return response()->json(Presenter::team($team, $this->teams));
    }

    private function participant(Request $request): Participant
    {
        /** @var Participant $p */
        $p = $request->attributes->get('efc_participant');

        return $p;
    }

    private function ownTeam(Request $request): Team
    {
        $team = $this->participant($request)->team;
        if ($team === null) {
            throw new RuleViolation('no_team', 'You are not on a team.', [], 404);
        }

        return $team;
    }
}
