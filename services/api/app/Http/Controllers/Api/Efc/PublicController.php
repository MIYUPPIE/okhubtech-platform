<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\Efc;

use App\Efc\ActivityLog;
use App\Efc\Cadre;
use App\Efc\EditionStatus;
use App\Efc\Eligibility;
use App\Efc\Presenter;
use App\Efc\ResultsService;
use App\Efc\RuleViolation;
use App\Efc\Tokens;
use App\Models\Efc\Award;
use App\Models\Efc\Certificate;
use App\Models\Efc\Edition;
use App\Models\Efc\Participant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

final class PublicController
{
    public function current(): JsonResponse
    {
        $edition = Edition::query()
            ->where('status', '!=', EditionStatus::Draft->value)
            ->orderByDesc('id')
            ->first();

        if ($edition === null) {
            return response()->json(['message' => 'No edition has been announced yet.'], 404);
        }

        return response()->json(Presenter::edition($edition));
    }

    public function show(Edition $edition): JsonResponse
    {
        abort_unless($edition->status->isPublic(), 404);

        return response()->json(Presenter::edition($edition));
    }

    public function register(Request $request, Edition $edition): JsonResponse
    {
        abort_unless($edition->status->isPublic(), 404);
        if (! Presenter::registrationOpen($edition)) {
            throw new RuleViolation('registration_closed', 'Registration for this edition is not open.');
        }

        $data = $request->validate([
            'cadre' => ['required', Rule::in(Cadre::values())],
            'full_name' => ['required', 'string', 'min:3', 'max:120'],
            'email' => ['required', 'email:rfc', 'max:180'],
            'phone' => ['required', 'string', 'regex:/^\+?[0-9 ()-]{7,20}$/'],
            'date_of_birth' => ['required', 'date_format:Y-m-d'],
            'gender' => ['nullable', Rule::in(['female', 'male', 'prefer_not_to_say'])],
            'state_of_residence' => ['required', 'string', 'max:60'],
            'institution_type' => ['required', Rule::in(array_keys(config('efc.institution_types')))],
            'institution_name' => ['required', 'string', 'min:3', 'max:180'],
            'programme' => ['required', Rule::in(array_keys(config('efc.programmes')))],
            'course_of_study' => ['required', 'string', 'max:120'],
            'level' => ['required', 'string', 'max:40'],
            'study_status' => ['required', Rule::in(array_keys(config('efc.study_statuses')))],
            'completion_year' => ['nullable', 'integer', 'min:2000', 'max:2100'],
            'proof_of_study_url' => ['required', 'url:https,http', 'max:500'],
            'hub_id' => ['required', 'integer', Rule::exists('efc_hubs', 'id')->where('edition_id', $edition->id)],
            'preferred_challenge_id' => ['nullable', 'integer', Rule::exists('efc_challenges', 'id')->where('edition_id', $edition->id)],
            'guardian_name' => ['nullable', 'string', 'max:120'],
            'guardian_phone' => ['nullable', 'string', 'regex:/^\+?[0-9 ()-]{7,20}$/'],
            'guardian_consent' => ['sometimes', 'boolean'],
            'skills' => ['nullable', 'array', 'max:12'],
            'skills.*' => ['string', 'max:60'],
            'motivation' => ['nullable', 'string', 'max:2000'],
            'matching_opt_in' => ['sometimes', 'boolean'],
        ]);

        $asOf = $edition->build_starts_at ?? now();
        $errors = Eligibility::check($data, $edition->eligibilityRules(), config('efc.programmes'), $asOf);
        if ($errors !== []) {
            throw ValidationException::withMessages(array_map(static fn (string $m): array => [$m], $errors));
        }

        $email = strtolower(trim($data['email']));
        if (Participant::query()->where('edition_id', $edition->id)->where('email', $email)->exists()) {
            throw new RuleViolation('already_registered', 'This email is already registered for this edition. Ask the organisers to reissue your access token.', [], 409);
        }

        $token = Tokens::issue('efcp');
        $participant = Participant::query()->create([
            ...$data,
            'email' => $email,
            'guardian_consent' => (bool) ($data['guardian_consent'] ?? false),
            'matching_opt_in' => (bool) ($data['matching_opt_in'] ?? false),
            'edition_id' => $edition->id,
            'verification_status' => 'pending',
            'token_hash' => Tokens::hash($token),
        ]);

        ActivityLog::record($edition->id, 'participant', $participant->id, 'participant.registered', $participant, [
            'cadre' => $participant->cadre->value,
            'hub_id' => $participant->hub_id,
            'institution_type' => $participant->institution_type,
        ]);

        return response()->json([
            'participant' => Presenter::self($participant->refresh()),
            'access_token' => $token,
            'message' => 'Registered. Keep this access token safe: it is shown only once.',
        ], 201);
    }

    public function results(Edition $edition, ResultsService $results): JsonResponse
    {
        abort_unless($edition->status === EditionStatus::Completed, 404);

        $standings = array_map(static fn (array $row): array => [
            'rank' => $row['rank'],
            'team_id' => $row['team_id'],
            'name' => $row['name'],
            'total' => $row['total'],
            'criteria' => $row['criteria'],
            'balance_index' => $row['balance_index'],
            'eligible' => $row['eligible'],
            'members' => array_map(static fn (array $m): array => [
                'full_name' => $m['full_name'],
                'cadre' => $m['cadre'],
            ], $row['members']),
        ], $results->standings($edition));

        $awards = Award::query()
            ->where('edition_id', $edition->id)
            ->with(['team', 'participant'])
            ->orderBy('id')
            ->get()
            ->map(static fn (Award $a): array => [
                'award_key' => $a->award_key,
                'award' => config("efc.awards.{$a->award_key}"),
                'team' => $a->team->name,
                'participant' => $a->participant?->full_name,
                'cadre' => $a->participant?->cadre->value,
            ]);

        return response()->json([
            'edition' => $edition->name,
            'published_at' => $edition->results_published_at?->toIso8601String(),
            'awards' => $awards,
            'standings' => $standings,
        ]);
    }

    public function certificate(string $code): JsonResponse
    {
        $certificate = Certificate::query()->where('code', strtoupper(trim($code)))->firstOrFail();

        return response()->json(Presenter::certificate($certificate));
    }
}
