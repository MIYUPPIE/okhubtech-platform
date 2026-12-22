<?php

declare(strict_types=1);

namespace Tests\Feature\Efc;

use App\Efc\EditionStatus;
use App\Models\Efc\Participant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Tests\TestCase;

final class RegistrationTest extends TestCase
{
    use EfcFixtures;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpEfc();
    }

    public function test_public_edition_shows_rules_tracks_and_which_cadre_is_needed(): void
    {
        $edition = $this->edition();
        $this->register($edition, 'engineer');
        $this->register($edition, 'engineer');
        $this->register($edition, 'technologist');

        $this->getJson('/api/v1/efc/editions/current')
            ->assertOk()
            ->assertJsonPath('slug', $edition->slug)
            ->assertJsonPath('registration_open', true)
            ->assertJsonPath('rules.team_size', 4)
            ->assertJsonPath('registrations_by_cadre.engineer', 2)
            ->assertJsonPath('most_needed_cadres', ['technician', 'craftsman'])
            ->assertJsonPath('hubs.0.team_places_left', 20)
            ->assertJsonPath('programmes.ntc.cadre', 'craftsman')
            ->assertJsonCount(4, 'milestones');
    }

    public function test_draft_editions_are_hidden(): void
    {
        $edition = $this->edition(EditionStatus::Draft);

        $this->getJson('/api/v1/efc/editions/current')->assertNotFound();
        $this->getJson("/api/v1/efc/editions/{$edition->slug}")->assertNotFound();
        $this->postJson("/api/v1/efc/editions/{$edition->slug}/register", $this->studentPayload($edition, 'engineer'))->assertNotFound();
    }

    public function test_registration_returns_a_one_time_token_and_stores_only_its_hash(): void
    {
        $edition = $this->edition();
        [$participant, $token] = $this->register($edition, 'craftsman');

        $this->assertStringStartsWith('efcp_', $token);
        $this->assertSame(hash('sha256', $token), $participant->token_hash);
        $this->assertSame('pending', $participant->verification_status);

        $this->as($token)->getJson('/api/v1/efc/me')
            ->assertOk()
            ->assertJsonPath('participant.cadre', 'craftsman')
            ->assertJsonPath('next_steps.0.code', 'await_verification')
            ->assertJsonMissingPath('participant.token_hash');
    }

    public function test_eligibility_errors_come_back_as_field_errors(): void
    {
        $edition = $this->edition();

        $this->postJson("/api/v1/efc/editions/{$edition->slug}/register", $this->studentPayload($edition, 'engineer', ['programme' => 'nd']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['cadre', 'institution_type']);

        $this->postJson("/api/v1/efc/editions/{$edition->slug}/register", $this->studentPayload($edition, 'craftsman', ['date_of_birth' => now()->subYears(16)->format('Y-m-d')]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['guardian_consent']);

        $this->postJson("/api/v1/efc/editions/{$edition->slug}/register", $this->studentPayload($edition, 'craftsman', [
            'date_of_birth' => now()->subYears(16)->format('Y-m-d'),
            'guardian_name' => 'Mrs Adeyemi',
            'guardian_phone' => '08031234567',
            'guardian_consent' => true,
        ]))->assertCreated();
    }

    public function test_required_fields_and_hub_must_belong_to_the_edition(): void
    {
        $edition = $this->edition();
        $other = $this->edition();

        $this->postJson("/api/v1/efc/editions/{$edition->slug}/register", [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['cadre', 'full_name', 'email', 'phone', 'date_of_birth', 'programme', 'hub_id', 'proof_of_study_url']);

        $this->postJson("/api/v1/efc/editions/{$edition->slug}/register", $this->studentPayload($edition, 'engineer', ['hub_id' => $this->hub($other)->id]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['hub_id']);
    }

    public function test_one_registration_per_email_per_edition(): void
    {
        $edition = $this->edition();
        $this->register($edition, 'engineer', ['email' => 'Ada@Example.com']);

        $this->postJson("/api/v1/efc/editions/{$edition->slug}/register", $this->studentPayload($edition, 'engineer', ['email' => 'ada@example.com ']))
            ->assertStatus(409)
            ->assertJsonPath('rule', 'already_registered');
        $this->assertSame(1, Participant::query()->count());
    }

    public function test_registration_closes_by_status_and_by_deadline(): void
    {
        $closedByStatus = $this->edition(EditionStatus::TeamFormation);
        $this->postJson("/api/v1/efc/editions/{$closedByStatus->slug}/register", $this->studentPayload($closedByStatus, 'engineer'))
            ->assertUnprocessable()
            ->assertJsonPath('rule', 'registration_closed');

        $closedByDate = $this->edition(EditionStatus::Registration, ['registration_closes_at' => now()->subMinute()]);
        $this->postJson("/api/v1/efc/editions/{$closedByDate->slug}/register", $this->studentPayload($closedByDate, 'engineer'))
            ->assertJsonPath('rule', 'registration_closed');

        $notYet = $this->edition(EditionStatus::Registration, ['registration_opens_at' => now()->addDay()]);
        $this->getJson("/api/v1/efc/editions/{$notYet->slug}")->assertJsonPath('registration_open', false);
    }

    public function test_tokens_are_required_and_checked(): void
    {
        $edition = $this->edition();

        $this->getJson('/api/v1/efc/me')->assertUnauthorized();
        $this->withToken('efcp_wrong')->getJson('/api/v1/efc/me')->assertUnauthorized();
        $this->withToken('efcp_wrong')->getJson('/api/v1/efc/judge/teams')->assertUnauthorized();
        $this->withToken('wrong')->getJson('/api/v1/efc/admin/editions')->assertUnauthorized();

        config(['efc.admin_token' => '']);
        $this->withToken('')->getJson('/api/v1/efc/admin/editions')->assertUnauthorized();

        // A participant token is not a judge token.
        [, $token] = $this->register($edition, 'engineer');
        $this->withToken($token)->getJson('/api/v1/efc/judge/teams')->assertUnauthorized();
    }

    public function test_registration_is_rate_limited_per_address(): void
    {
        $this->withMiddleware(ThrottleRequests::class);
        $edition = $this->edition();

        for ($i = 0; $i < 30; $i++) {
            $this->postJson("/api/v1/efc/editions/{$edition->slug}/register", [])->assertUnprocessable();
        }
        $this->postJson("/api/v1/efc/editions/{$edition->slug}/register", [])->assertStatus(429);
    }

    public function test_organiser_can_reissue_a_lost_token(): void
    {
        $edition = $this->edition();
        [$participant, $old] = $this->register($edition, 'technician');

        $new = $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/participants/{$participant->id}/token")->assertOk()->json('access_token');

        $this->as($old)->getJson('/api/v1/efc/me')->assertUnauthorized();
        $this->as($new)->getJson('/api/v1/efc/me')->assertOk();
    }
}
