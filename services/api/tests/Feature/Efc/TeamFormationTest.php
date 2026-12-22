<?php

declare(strict_types=1);

namespace Tests\Feature\Efc;

use App\Efc\EditionStatus;
use App\Models\Efc\Activity;
use App\Models\Efc\Participant;
use App\Models\Efc\Team;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class TeamFormationTest extends TestCase
{
    use EfcFixtures;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpEfc();
    }

    public function test_four_verified_members_who_signed_the_charter_confirm_a_team(): void
    {
        $edition = $this->edition();
        $team = $this->confirmedTeam($edition);

        [, $token] = $team['members']['craftsman'];
        $this->as($token)->getJson('/api/v1/efc/team')
            ->assertOk()
            ->assertJsonPath('status', 'confirmed')
            ->assertJsonPath('blockers', [])
            ->assertJsonPath('open_seats', [])
            ->assertJsonCount(4, 'members')
            ->assertJsonPath('members.0.phone', $team['members']['engineer'][0]->phone);

        $this->assertTrue(Activity::query()->where('action', 'team.confirmed')->exists());
    }

    public function test_team_lists_exactly_what_is_blocking_it(): void
    {
        $edition = $this->edition();
        [, $engineer] = $this->register($edition, 'engineer');

        $this->as($engineer)->postJson('/api/v1/efc/teams', ['name' => 'Solo'])
            ->assertCreated()
            ->assertJsonPath('status', 'forming')
            ->assertJsonPath('open_seats', ['technologist', 'technician', 'craftsman'])
            ->assertJsonFragment(['code' => 'member_unverified'])
            ->assertJsonFragment(['code' => 'charter_pending']);
    }

    public function test_one_seat_per_cadre(): void
    {
        $edition = $this->edition();
        [, $a] = $this->register($edition, 'technician');
        [, $b] = $this->register($edition, 'technician');
        $code = $this->as($a)->postJson('/api/v1/efc/teams', ['name' => 'Sparks'])->json('invite_code');

        $this->as($b)->postJson('/api/v1/efc/teams/join', ['invite_code' => $code])
            ->assertUnprocessable()
            ->assertJsonPath('rule', 'cadre_taken');
    }

    public function test_cannot_join_two_teams_or_a_team_at_another_hub(): void
    {
        $edition = $this->edition();
        $lagos = $edition->hubs()->create(['slug' => 'lagos', 'name' => 'Yaba Hub', 'city' => 'Lagos', 'state' => 'Lagos', 'team_capacity' => 5]);
        [, $engineer] = $this->register($edition, 'engineer');
        [, $craftsman] = $this->register($edition, 'craftsman', ['hub_id' => $lagos->id]);
        $code = $this->as($engineer)->postJson('/api/v1/efc/teams', ['name' => 'Ibadan Crew'])->json('invite_code');

        $this->as($craftsman)->postJson('/api/v1/efc/teams/join', ['invite_code' => $code])
            ->assertJsonPath('rule', 'hub_mismatch');
        $this->as($engineer)->postJson('/api/v1/efc/teams', ['name' => 'Second'])
            ->assertJsonPath('rule', 'already_on_team');
        $this->as($craftsman)->postJson('/api/v1/efc/teams/join', ['invite_code' => 'NOPE1234'])
            ->assertJsonPath('rule', 'invite_invalid');
    }

    public function test_invite_codes_are_case_insensitive_and_team_names_unique(): void
    {
        $edition = $this->edition();
        [, $a] = $this->register($edition, 'engineer');
        [, $b] = $this->register($edition, 'craftsman');
        [, $c] = $this->register($edition, 'technician');
        $code = $this->as($a)->postJson('/api/v1/efc/teams', ['name' => 'Forge'])->json('invite_code');

        $this->as($b)->postJson('/api/v1/efc/teams/join', ['invite_code' => strtolower($code)])->assertOk();
        $this->as($c)->postJson('/api/v1/efc/teams', ['name' => 'Forge'])->assertJsonValidationErrors(['name']);
    }

    public function test_leaving_passes_the_contact_role_and_the_last_member_out_dissolves_the_team(): void
    {
        $edition = $this->edition();
        [$eng, $a] = $this->register($edition, 'engineer');
        [$craft, $b] = $this->register($edition, 'craftsman');
        $team = $this->as($a)->postJson('/api/v1/efc/teams', ['name' => 'Short Lived'])->json();
        $this->as($b)->postJson('/api/v1/efc/teams/join', ['invite_code' => $team['invite_code']])->assertOk();

        $this->as($a)->postJson('/api/v1/efc/team/leave')->assertOk();
        $this->assertSame($craft->id, Team::query()->find($team['id'])->contact_participant_id);

        $this->as($b)->postJson('/api/v1/efc/team/leave')->assertOk();
        $this->assertNull(Team::query()->find($team['id']));
        $this->as($b)->getJson('/api/v1/efc/team')->assertNotFound()->assertJsonPath('rule', 'no_team');
    }

    public function test_hub_capacity_limits_new_teams(): void
    {
        $edition = $this->edition();
        $this->hub($edition)->update(['team_capacity' => 1]);
        [, $a] = $this->register($edition, 'engineer');
        [, $b] = $this->register($edition, 'engineer');

        $this->as($a)->postJson('/api/v1/efc/teams', ['name' => 'First'])->assertCreated();
        $this->as($b)->postJson('/api/v1/efc/teams', ['name' => 'Second'])->assertJsonPath('rule', 'hub_full');
    }

    public function test_teams_need_members_from_at_least_two_institutions(): void
    {
        $edition = $this->edition();
        $same = ['institution_name' => 'Yaba College of Technology'];
        $team = $this->confirmedTeam($edition, 'Yabatech Only', [
            'engineer' => $same + ['institution_type' => 'university', 'programme' => 'beng'],
            'technologist' => $same,
            'technician' => $same,
            'craftsman' => ['institution_name' => 'yaba college of technology.', 'institution_type' => 'skills_centre', 'programme' => 'nsq'],
        ]);

        $this->as($team['members']['engineer'][1])->getJson('/api/v1/efc/team')
            ->assertJsonPath('status', 'forming')
            ->assertJsonPath('blockers.0.code', 'institution_diversity');
    }

    public function test_rejecting_a_member_removes_them_and_unconfirms_the_team(): void
    {
        $edition = $this->edition();
        $team = $this->confirmedTeam($edition);
        [$craftsman, $token] = $team['members']['craftsman'];

        $this->verify($craftsman, 'rejected')->assertOk()->assertJsonPath('team_id', null);

        $this->assertSame('forming', Team::query()->find($team['team_id'])->status->value);
        $this->as($token)->getJson('/api/v1/efc/me')->assertJsonPath('next_steps.0.code', 'verification_rejected');
        $this->as($token)->postJson('/api/v1/efc/teams', ['name' => 'Comeback'])->assertJsonPath('rule', 'verification_rejected');
    }

    public function test_matching_forms_balanced_cross_institution_teams_after_a_dry_run(): void
    {
        $edition = $this->edition();
        $pool = [];
        foreach ([['engineer', 'University of Ibadan'], ['engineer', 'Obafemi Awolowo University'],
            ['technologist', 'The Polytechnic, Ibadan'], ['technologist', 'Federal Polytechnic Ede'],
            ['technician', 'The Polytechnic, Ibadan'], ['technician', 'Federal Polytechnic Ede'],
            ['craftsman', 'Government Technical College Ibadan'], ['craftsman', 'GTC Oyo'],
            ['craftsman', 'GTC Ogbomoso']] as [$cadre, $institution]) {
            [$p, $token] = $this->register($edition, $cadre, ['institution_name' => $institution, 'matching_opt_in' => true]);
            $this->verify($p)->assertOk();
            $pool[] = [$p, $token];
        }
        // Unverified students are never matched.
        $this->register($edition, 'engineer', ['matching_opt_in' => true]);

        $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/editions/{$edition->slug}/matching")
            ->assertJsonPath('rule', 'matching_closed');

        $this->moveTo($edition, EditionStatus::TeamFormation);

        $preview = $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/editions/{$edition->slug}/matching", ['dry_run' => true])
            ->assertOk()
            ->assertJsonPath('dry_run', true)
            ->assertJsonPath('teams_formed', 2)
            ->assertJsonPath('hubs.0.unmatched_by_cadre', ['craftsman' => 1]);
        $this->assertSame(0, Team::query()->count());

        $run = $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/editions/{$edition->slug}/matching", ['dry_run' => false])
            ->assertOk()
            ->assertJsonPath('teams_formed', 2)
            ->assertJsonPath('hubs.0.teams.0.name', 'Ibadan Family 01');
        $this->assertSame($preview->json('hubs.0.teams.0.members'), $run->json('hubs.0.teams.0.members'));

        foreach (Team::all() as $team) {
            $institutions = $team->members->pluck('institution_name')->unique();
            $this->assertGreaterThanOrEqual(3, $institutions->count());
            $this->assertSame('matched', $team->formed_by);
            $this->assertSame('forming', $team->status->value, 'members still sign the charter');
        }

        // Signing the charter confirms the matched team.
        $matched = Team::query()->orderBy('id')->first();
        foreach ($pool as [$p, $token]) {
            if ($p->refresh()->team_id === $matched->id) {
                $this->as($token)->postJson('/api/v1/efc/me/charter', ['accept' => true])->assertOk();
            }
        }
        $this->assertSame('confirmed', $matched->refresh()->status->value);
    }

    public function test_starting_the_build_phase_closes_unready_teams_and_locks_rosters(): void
    {
        $edition = $this->edition();
        $ready = $this->confirmedTeam($edition);
        [, $loner] = $this->register($edition, 'engineer');
        $loneTeam = $this->as($loner)->postJson('/api/v1/efc/teams', ['name' => 'Not Ready'])->json('id');

        $this->moveTo($edition, EditionStatus::TeamFormation);
        $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/editions/{$edition->slug}/status", ['status' => 'building'])
            ->assertOk()
            ->assertJsonPath('teams_marked_incomplete', 1);

        $this->assertSame('incomplete', Team::query()->find($loneTeam)->status->value);
        $this->assertStringContainsString('needs a technologist', Team::query()->find($loneTeam)->status_reason);
        $this->assertSame('confirmed', Team::query()->find($ready['team_id'])->status->value);

        $this->as($ready['members']['craftsman'][1])->postJson('/api/v1/efc/team/leave')->assertJsonPath('rule', 'team_formation_closed');
        $this->as($ready['members']['craftsman'][1])->patchJson('/api/v1/efc/team', ['name' => 'Renamed'])->assertJsonPath('rule', 'team_formation_closed');
    }

    public function test_organiser_replaces_a_dropout_with_the_next_waiting_student_of_the_same_cadre(): void
    {
        $edition = $this->edition();
        $team = $this->confirmedTeam($edition);
        [$first] = $this->register($edition, 'craftsman', ['matching_opt_in' => true]);
        [$second] = $this->register($edition, 'craftsman', ['matching_opt_in' => true]);
        $this->verify($second)->assertOk();
        $this->verify($first)->assertOk();
        $this->moveTo($edition, EditionStatus::TeamFormation);

        $outgoing = $team['members']['craftsman'][0];
        $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/teams/{$team['team_id']}/replace-member", ['outgoing_participant_id' => $outgoing->id])
            ->assertOk()
            ->assertJsonPath('replacement.id', $first->id)
            ->assertJsonPath('team.status', 'forming');

        $this->assertTrue($outgoing->refresh()->withdrawn);
        $this->assertNull($outgoing->team_id);

        $wrongCadre = $team['members']['engineer'][0];
        $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/teams/{$team['team_id']}/replace-member", [
            'outgoing_participant_id' => $wrongCadre->id,
            'replacement_participant_id' => $second->id,
        ])->assertJsonPath('rule', 'replacement_ineligible');

        $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/teams/{$team['team_id']}/replace-member", ['outgoing_participant_id' => $wrongCadre->id])
            ->assertJsonPath('rule', 'no_replacement');
    }

    public function test_next_steps_guide_a_student_through_formation(): void
    {
        $edition = $this->edition();
        [$p, $token] = $this->register($edition, 'technologist');

        $codes = fn (): array => array_column($this->as($token)->getJson('/api/v1/efc/me')->json('next_steps'), 'code');

        $this->assertSame(['await_verification', 'sign_charter', 'find_team'], $codes());
        $this->verify($p);
        $this->as($token)->postJson('/api/v1/efc/me/charter', ['accept' => true]);
        $this->as($token)->putJson('/api/v1/efc/me/matching', ['opt_in' => true])->assertOk();
        $this->assertSame(['await_matching'], $codes());
    }

    public function test_charter_must_be_explicitly_accepted(): void
    {
        $edition = $this->edition();
        [, $token] = $this->register($edition, 'technologist');

        $this->as($token)->postJson('/api/v1/efc/me/charter', ['accept' => false])->assertJsonValidationErrors(['accept']);
        $this->assertNull(Participant::query()->first()->charter_accepted_at);
    }
}
