<?php

declare(strict_types=1);

namespace Tests\Feature\Efc;

use App\Efc\EditionStatus;
use App\Models\Efc\Edition;
use App\Models\Efc\Hub;
use App\Models\Efc\Participant;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Illuminate\Testing\TestResponse;

trait EfcFixtures
{
    protected const ADMIN = 'test-efc-admin-token';

    private static int $seq = 0;

    protected function setUpEfc(bool $throttle = false): void
    {
        config(['efc.admin_token' => self::ADMIN]);
        if (! $throttle) {
            $this->withoutMiddleware(ThrottleRequests::class);
        }
    }

    protected function edition(EditionStatus $status = EditionStatus::Registration, array $overrides = []): Edition
    {
        $edition = Edition::query()->create([
            ...config('efc.defaults'),
            'slug' => 'efc-test-'.(++self::$seq),
            'name' => 'EFC Test',
            'status' => $status,
            'rubric' => config('efc.rubric'),
            'milestones' => config('efc.milestones'),
            ...$overrides,
        ]);
        $edition->hubs()->create(['slug' => 'ibadan', 'name' => 'OKHub Ibadan', 'city' => 'Ibadan', 'state' => 'Oyo', 'team_capacity' => 20]);
        $edition->challenges()->create([
            'slug' => 'factory',
            'title' => 'Smart small factory',
            'problem' => 'Defects go unnoticed.',
            'brief' => 'Detect them.',
            'budget_cap_ngn' => 500000,
        ]);

        return $edition->refresh();
    }

    protected function hub(Edition $edition): Hub
    {
        return $edition->hubs()->firstOrFail();
    }

    /** @return array<string, mixed> */
    protected function studentPayload(Edition $edition, string $cadre, array $overrides = []): array
    {
        $byCadre = [
            'engineer' => ['programme' => 'beng', 'institution_type' => 'university', 'institution_name' => 'University of Ibadan', 'course_of_study' => 'Mechanical Engineering', 'level' => '400L'],
            'technologist' => ['programme' => 'hnd', 'institution_type' => 'polytechnic', 'institution_name' => 'The Polytechnic, Ibadan', 'course_of_study' => 'Electrical/Electronic Engineering Technology', 'level' => 'HND1'],
            'technician' => ['programme' => 'nd', 'institution_type' => 'polytechnic', 'institution_name' => 'Federal Polytechnic Ede', 'course_of_study' => 'Electrical Engineering Technology', 'level' => 'ND2'],
            'craftsman' => ['programme' => 'ntc', 'institution_type' => 'technical_college', 'institution_name' => 'Government Technical College Ibadan', 'course_of_study' => 'Fabrication and Welding', 'level' => 'NTC3'],
        ];
        $n = ++self::$seq;

        return $overrides + $byCadre[$cadre] + [
            'cadre' => $cadre,
            'full_name' => ucfirst($cadre)." Student {$n}",
            'email' => "{$cadre}{$n}@example.com",
            'phone' => '+234 803 000 '.str_pad((string) $n, 4, '0', STR_PAD_LEFT),
            'date_of_birth' => '2003-06-15',
            'state_of_residence' => 'Oyo',
            'study_status' => 'current_student',
            'completion_year' => (int) now()->format('Y') + 1,
            'proof_of_study_url' => 'https://example.com/student-id.jpg',
            'hub_id' => $this->hub($edition)->id,
        ];
    }

    /** Register over HTTP. @return array{0: Participant, 1: string} */
    protected function register(Edition $edition, string $cadre, array $overrides = []): array
    {
        $response = $this->postJson("/api/v1/efc/editions/{$edition->slug}/register", $this->studentPayload($edition, $cadre, $overrides))
            ->assertCreated();

        return [Participant::query()->findOrFail($response->json('participant.id')), $response->json('access_token')];
    }

    protected function verify(Participant $participant, string $status = 'verified'): TestResponse
    {
        return $this->withToken(self::ADMIN)->patchJson("/api/v1/efc/admin/participants/{$participant->id}/verification", [
            'verification_status' => $status,
            'note' => $status === 'rejected' ? 'ID card unreadable.' : null,
        ]);
    }

    protected function as(string $token): static
    {
        return $this->withToken($token);
    }

    /**
     * A full, confirmed team built through the public API.
     *
     * @return array{team_id:int, members: array<string, array{0: Participant, 1: string}>}
     */
    protected function confirmedTeam(Edition $edition, string $name = 'Iron Family', array $institutionOverrides = []): array
    {
        $members = [];
        foreach (['engineer', 'technologist', 'technician', 'craftsman'] as $cadre) {
            $members[$cadre] = $this->register($edition, $cadre, $institutionOverrides[$cadre] ?? []);
            $this->verify($members[$cadre][0])->assertOk();
            $this->as($members[$cadre][1])->postJson('/api/v1/efc/me/charter', ['accept' => true])->assertOk();
        }

        $created = $this->as($members['engineer'][1])->postJson('/api/v1/efc/teams', ['name' => $name])->assertCreated();
        $code = $created->json('invite_code');
        foreach (['technologist', 'technician', 'craftsman'] as $cadre) {
            $this->as($members[$cadre][1])->postJson('/api/v1/efc/teams/join', ['invite_code' => $code])->assertOk();
        }

        return ['team_id' => $created->json('id'), 'members' => $members];
    }

    protected function moveTo(Edition $edition, EditionStatus $status): void
    {
        $this->withToken(self::ADMIN)
            ->postJson("/api/v1/efc/admin/editions/{$edition->slug}/status", ['status' => $status->value])
            ->assertOk();
        $edition->refresh();
    }
}
