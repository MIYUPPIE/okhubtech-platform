<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Efc;

use App\Efc\ActivityLog;
use App\Efc\Cadre;
use App\Efc\EditionStatus;
use App\Efc\Institution;
use App\Efc\Presenter;
use App\Efc\ResultsService;
use App\Efc\RuleViolation;
use App\Efc\TeamService;
use App\Efc\TeamStatus;
use App\Efc\Tokens;
use App\Models\Efc\Challenge;
use App\Models\Efc\Contribution;
use App\Models\Efc\Edition;
use App\Models\Efc\Hub;
use App\Models\Efc\Judge;
use App\Models\Efc\MilestoneSubmission;
use App\Models\Efc\Participant;
use App\Models\Efc\Score;
use App\Models\Efc\Team;
use App\Models\Efc\Viva;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

final class AdminEditionController
{
    private const RULE_FIELDS = [
        'min_age', 'max_age', 'guardian_consent_under', 'min_distinct_institutions',
        'min_verified_contributions', 'max_hours_per_contribution', 'viva_pass_mark', 'min_judges_per_team',
    ];

    public function __construct(
        private readonly TeamService $teams,
        private readonly ResultsService $results,
    ) {}

    public function index(): JsonResponse
    {
        return response()->json(Edition::query()->orderByDesc('id')->get(['id', 'slug', 'name', 'status', 'created_at']));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->editionRules(null) + [
            'slug' => ['required', 'string', 'alpha_dash', 'max:60', 'unique:efc_editions,slug'],
            'name' => ['required', 'string', 'max:120'],
        ]);

        $edition = Edition::query()->create([
            ...config('efc.defaults'),
            ...$data,
            'status' => EditionStatus::Draft,
            'rubric' => config('efc.rubric'),
            'milestones' => config('efc.milestones'),
        ]);
        ActivityLog::record($edition->id, 'admin', null, 'edition.created', $edition);

        return response()->json($this->detail($edition->refresh()), 201);
    }

    public function show(Edition $edition): JsonResponse
    {
        return response()->json($this->detail($edition));
    }

    public function update(Request $request, Edition $edition): JsonResponse
    {
        $data = $request->validate($this->editionRules($edition));

        $touchesRules = array_intersect(array_keys($data), self::RULE_FIELDS) !== [];
        if ($touchesRules && ! in_array($edition->status, [EditionStatus::Draft, EditionStatus::Registration], true)) {
            throw new RuleViolation('rules_locked', 'Competition rules are fixed once team formation starts.');
        }

        $edition->fill($data);
        if ((int) $edition->min_age > (int) $edition->max_age) {
            throw new RuleViolation('age_range', 'The minimum age must not exceed the maximum age.');
        }
        $edition->save();
        ActivityLog::record($edition->id, 'admin', null, 'edition.updated', $edition, ['fields' => array_keys($data)]);

        return response()->json($this->detail($edition));
    }

    public function transition(Request $request, Edition $edition): JsonResponse
    {
        $data = $request->validate(['status' => ['required', Rule::in(EditionStatus::values())]]);
        $to = EditionStatus::from($data['status']);
        $from = $edition->status;

        if ($to === EditionStatus::Completed) {
            throw new RuleViolation('use_publish', 'Publish results to complete an edition.');
        }
        if (! $from->canMoveTo($to)) {
            throw new RuleViolation('invalid_transition', "An edition cannot move from {$from->value} to {$to->value}.");
        }
        if ($to === EditionStatus::Registration && ($edition->hubs()->doesntExist() || $edition->challenges()->doesntExist())) {
            throw new RuleViolation('not_ready', 'Add at least one build hub and one challenge before opening registration.');
        }

        $meta = DB::transaction(function () use ($edition, $to): array {
            $meta = [];
            if ($to === EditionStatus::Building) {
                $meta['teams_marked_incomplete'] = $this->teams->closeFormation($edition);
            }
            $edition->forceFill(['status' => $to])->save();

            return $meta;
        });
        ActivityLog::record($edition->id, 'admin', null, 'edition.status_changed', $edition, ['from' => $from->value, 'to' => $to->value] + $meta);

        return response()->json(['status' => $to->value] + $meta);
    }

    public function storeChallenge(Request $request, Edition $edition): JsonResponse
    {
        $data = $request->validate($this->challengeRules($edition, null));
        $challenge = $edition->challenges()->create($data);
        ActivityLog::record($edition->id, 'admin', null, 'challenge.created', $challenge);

        return response()->json(Presenter::challenge($challenge), 201);
    }

    public function updateChallenge(Request $request, Edition $edition, Challenge $challenge): JsonResponse
    {
        abort_unless($challenge->edition_id === $edition->id, 404);
        $challenge->update($request->validate($this->challengeRules($edition, $challenge)));

        return response()->json(Presenter::challenge($challenge));
    }

    public function storeHub(Request $request, Edition $edition): JsonResponse
    {
        $data = $request->validate($this->hubRules($edition, null));
        $hub = $edition->hubs()->create($data);
        ActivityLog::record($edition->id, 'admin', null, 'hub.created', $hub);

        return response()->json($hub, 201);
    }

    public function updateHub(Request $request, Edition $edition, Hub $hub): JsonResponse
    {
        abort_unless($hub->edition_id === $edition->id, 404);
        $hub->update($request->validate($this->hubRules($edition, $hub)));

        return response()->json($hub);
    }

    public function participants(Request $request, Edition $edition): JsonResponse
    {
        $filters = $request->validate([
            'cadre' => ['nullable', Rule::in(Cadre::values())],
            'verification_status' => ['nullable', Rule::in(['pending', 'verified', 'rejected'])],
            'hub_id' => ['nullable', 'integer'],
            'unassigned' => ['nullable', 'boolean'],
        ]);

        $page = Participant::query()
            ->where('edition_id', $edition->id)
            ->when($filters['cadre'] ?? null, static fn ($q, $v) => $q->where('cadre', $v))
            ->when($filters['verification_status'] ?? null, static fn ($q, $v) => $q->where('verification_status', $v))
            ->when($filters['hub_id'] ?? null, static fn ($q, $v) => $q->where('hub_id', $v))
            ->when($request->boolean('unassigned'), static fn ($q) => $q->whereNull('team_id'))
            ->orderBy('id')
            ->paginate(50);

        $page->getCollection()->transform(static fn (Participant $p): array => Presenter::self($p) + [
            'proof_of_study_url' => $p->proof_of_study_url,
            'guardian_name' => $p->guardian_name,
            'guardian_phone' => $p->guardian_phone,
            'guardian_consent' => $p->guardian_consent,
            'motivation' => $p->motivation,
            'registered_at' => $p->created_at?->toIso8601String(),
        ]);

        return response()->json($page);
    }

    public function teams(Edition $edition): JsonResponse
    {
        $teams = Team::query()->where('edition_id', $edition->id)->orderBy('id')->get();

        return response()->json($teams->map(fn (Team $t): array => Presenter::team($t, $this->teams)));
    }

    public function matching(Request $request, Edition $edition): JsonResponse
    {
        $data = $request->validate(['dry_run' => ['sometimes', 'boolean']]);

        return response()->json($this->teams->runMatching($edition, (bool) ($data['dry_run'] ?? true)));
    }

    public function storeJudge(Request $request, Edition $edition): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email:rfc', 'max:180', Rule::unique('efc_judges', 'email')->where('edition_id', $edition->id)],
            'affiliation' => ['nullable', 'string', 'max:180'],
            'expertise' => ['nullable', 'string', 'max:180'],
        ]);
        $token = Tokens::issue('efcj');
        $judge = $edition->judges()->create([...$data, 'email' => strtolower($data['email']), 'token_hash' => Tokens::hash($token)]);
        ActivityLog::record($edition->id, 'admin', null, 'judge.created', $judge);

        return response()->json(['judge' => $judge, 'access_token' => $token], 201);
    }

    public function judges(Edition $edition): JsonResponse
    {
        $competing = Team::query()->where('edition_id', $edition->id)->where('status', TeamStatus::Confirmed->value)->count();

        return response()->json($edition->judges()->orderBy('id')->get()->map(static fn (Judge $j): array => [
            'id' => $j->id,
            'name' => $j->name,
            'email' => $j->email,
            'affiliation' => $j->affiliation,
            'expertise' => $j->expertise,
            'teams_scored' => Score::query()->where('judge_id', $j->id)->count(),
            'vivas_recorded' => Viva::query()->where('judge_id', $j->id)->count(),
            'competing_teams' => $competing,
        ]));
    }

    public function standings(Edition $edition): JsonResponse
    {
        return response()->json(['standings' => $this->results->standings($edition)]);
    }

    public function publish(Edition $edition): JsonResponse
    {
        return response()->json($this->results->publish($edition));
    }

    /**
     * The numbers that say whether the model works: are all four cadres
     * turning up, are they forming teams, is the work balanced?
     */
    public function stats(Edition $edition): JsonResponse
    {
        $participants = Participant::query()->where('edition_id', $edition->id);
        $byCadre = (clone $participants)->toBase()->selectRaw('cadre, verification_status, COUNT(*) as n')
            ->groupBy('cadre', 'verification_status')->get();
        $registrations = [];
        foreach (Cadre::values() as $cadre) {
            $registrations[$cadre] = ['pending' => 0, 'verified' => 0, 'rejected' => 0];
        }
        foreach ($byCadre as $row) {
            $registrations[$row->cadre][$row->verification_status] = (int) $row->n;
        }

        $teams = Team::query()->where('edition_id', $edition->id);
        $teamIds = (clone $teams)->pluck('id');
        $confirmedIds = (clone $teams)->where('status', TeamStatus::Confirmed->value)->pluck('id');
        $verifiedTotal = (clone $participants)->where('verification_status', 'verified')->count();
        $onConfirmed = (clone $participants)->whereIn('team_id', $confirmedIds)->count();

        $pool = [];
        foreach ($edition->hubs as $hub) {
            $pool[$hub->slug] = $this->teams->waitingPool($edition->id, $hub->id)->toBase()
                ->reorder()->selectRaw('cadre, COUNT(*) as n')->groupBy('cadre')->pluck('n', 'cadre');
        }

        $diversity = $confirmedIds->isEmpty() ? null : round(
            Participant::query()->whereIn('team_id', $confirmedIds)->get(['team_id', 'institution_name'])
                ->groupBy('team_id')
                ->map(static fn ($members): int => $members->map(static fn ($m): string => Institution::normalize($m->institution_name))->unique()->count())
                ->avg(),
            2,
        );

        return response()->json([
            'status' => $edition->status->value,
            'registrations_by_cadre' => $registrations,
            'registrations_by_institution_type' => (clone $participants)->toBase()->selectRaw('institution_type, COUNT(*) as n')->groupBy('institution_type')->pluck('n', 'institution_type'),
            'teams_by_status' => (clone $teams)->toBase()->selectRaw('status, COUNT(*) as n')->groupBy('status')->pluck('n', 'status'),
            'teams_by_origin' => (clone $teams)->toBase()->selectRaw('formed_by, COUNT(*) as n')->groupBy('formed_by')->pluck('n', 'formed_by'),
            'matching_pool_by_hub' => $pool,
            'verified_on_confirmed_team_rate' => $verifiedTotal === 0 ? null : round($onConfirmed / $verifiedTotal, 4),
            'average_institutions_per_confirmed_team' => $diversity,
            'contributions' => [
                'logged' => Contribution::query()->whereIn('team_id', $teamIds)->count(),
                'verified' => Contribution::query()->whereIn('team_id', $teamIds)->whereNotNull('verified_at')->count(),
                'verified_hours' => (float) Contribution::query()->whereIn('team_id', $teamIds)->whereNotNull('verified_at')->sum('hours'),
            ],
            'milestones' => MilestoneSubmission::query()->toBase()->whereIn('team_id', $teamIds)
                ->selectRaw('milestone_key, review_status, COUNT(*) as n')
                ->groupBy('milestone_key', 'review_status')->get(),
        ]);
    }

    /** @return array<string, mixed> */
    private function detail(Edition $edition): array
    {
        return Presenter::edition($edition) + ['id' => $edition->id];
    }

    /** @return array<string, list<mixed>> */
    private function editionRules(?Edition $edition): array
    {
        $rules = [
            'name' => ['sometimes', 'string', 'max:120'],
            'tagline' => ['sometimes', 'string', 'max:160'],
            'summary' => ['nullable', 'string', 'max:5000'],
            'registration_opens_at' => ['nullable', 'date'],
            'registration_closes_at' => ['nullable', 'date'],
            'build_starts_at' => ['nullable', 'date'],
            'demo_day_at' => ['nullable', 'date'],
            'finale_at' => ['nullable', 'date'],
            'min_age' => ['sometimes', 'integer', 'min:12', 'max:60'],
            'max_age' => ['sometimes', 'integer', 'min:12', 'max:80'],
            'guardian_consent_under' => ['sometimes', 'integer', 'min:0', 'max:21'],
            'min_distinct_institutions' => ['sometimes', 'integer', 'min:1', 'max:4'],
            'min_verified_contributions' => ['sometimes', 'integer', 'min:0', 'max:50'],
            'max_hours_per_contribution' => ['sometimes', 'integer', 'min:1', 'max:24'],
            'viva_pass_mark' => ['sometimes', 'numeric', 'min:0', 'max:10'],
            'min_judges_per_team' => ['sometimes', 'integer', 'min:1', 'max:20'],
        ];
        if ($edition === null) {
            $rules['registration_closes_at'][] = 'after_or_equal:registration_opens_at';
        }

        return $rules;
    }

    /** @return array<string, list<mixed>> */
    private function challengeRules(Edition $edition, ?Challenge $challenge): array
    {
        $required = $challenge === null ? 'required' : 'sometimes';

        return [
            'slug' => [$required, 'string', 'alpha_dash', 'max:60', Rule::unique('efc_challenges', 'slug')->where('edition_id', $edition->id)->ignore($challenge?->id)],
            'title' => [$required, 'string', 'max:160'],
            'problem' => [$required, 'string', 'max:5000'],
            'brief' => [$required, 'string', 'max:10000'],
            'requirements' => ['nullable', 'array', 'max:30'],
            'requirements.*' => ['string', 'max:500'],
            'sponsor_name' => ['nullable', 'string', 'max:160'],
            'budget_cap_ngn' => ['nullable', 'integer', 'min:0', 'max:100000000'],
        ];
    }

    /** @return array<string, list<mixed>> */
    private function hubRules(Edition $edition, ?Hub $hub): array
    {
        $required = $hub === null ? 'required' : 'sometimes';

        return [
            'slug' => [$required, 'string', 'alpha_dash', 'max:60', Rule::unique('efc_hubs', 'slug')->where('edition_id', $edition->id)->ignore($hub?->id)],
            'name' => [$required, 'string', 'max:160'],
            'city' => [$required, 'string', 'max:80'],
            'state' => [$required, 'string', 'max:80'],
            'address' => ['nullable', 'string', 'max:500'],
            'team_capacity' => [$required, 'integer', 'min:1', 'max:500'],
        ];
    }
}
