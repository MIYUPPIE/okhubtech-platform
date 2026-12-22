<?php

declare(strict_types=1);

namespace Tests\Feature\Efc;

use App\Efc\EditionStatus;
use App\Models\Efc\Certificate;
use App\Models\Efc\Edition;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * One whole edition through the API, as organisers, students and judges
 * would run it.
 */
final class CompetitionLifecycleTest extends TestCase
{
    use EfcFixtures;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpEfc();
    }

    public function test_a_full_edition_from_setup_to_certificates(): void
    {
        // 1. Organisers set up the edition.
        $admin = fn () => $this->withToken(self::ADMIN);
        $admin()->postJson('/api/v1/efc/admin/editions', ['slug' => 'efc-2027', 'name' => 'EFC 2027'])
            ->assertCreated()
            ->assertJsonPath('status', 'draft')
            ->assertJsonPath('rules.min_verified_contributions', 3);
        $admin()->postJson('/api/v1/efc/admin/editions/efc-2027/status', ['status' => 'registration'])
            ->assertJsonPath('rule', 'not_ready');
        $admin()->postJson('/api/v1/efc/admin/editions/efc-2027/hubs', [
            'slug' => 'ibadan', 'name' => 'OKHub Ibadan', 'city' => 'Ibadan', 'state' => 'Oyo', 'team_capacity' => 20,
        ])->assertCreated();
        $admin()->postJson('/api/v1/efc/admin/editions/efc-2027/challenges', [
            'slug' => 'factory', 'title' => 'Smart small factory', 'problem' => 'Defects go unnoticed.',
            'brief' => 'Detect them live.', 'budget_cap_ngn' => 400000, 'requirements' => ['Works live'],
        ])->assertCreated();
        $admin()->patchJson('/api/v1/efc/admin/editions/efc-2027', ['min_judges_per_team' => 3])->assertOk();
        $admin()->postJson('/api/v1/efc/admin/editions/efc-2027/status', ['status' => 'registration'])->assertOk();
        $edition = Edition::query()->where('slug', 'efc-2027')->firstOrFail();

        // 2. Students register and form two teams.
        $alpha = $this->confirmedTeam($edition, 'Alpha Works');
        $beta = $this->confirmedTeam($edition, 'Beta Forge', [
            'engineer' => ['institution_name' => 'Obafemi Awolowo University'],
            'craftsman' => ['institution_name' => 'GTC Oyo'],
        ]);
        $this->moveTo($edition, EditionStatus::TeamFormation);
        $admin()->patchJson('/api/v1/efc/admin/editions/efc-2027', ['min_age' => 16])->assertJsonPath('rule', 'rules_locked');
        $this->moveTo($edition, EditionStatus::Building);

        // 3. Build phase: everyone logs work, teammates verify, milestones, final submission.
        foreach ([$alpha, $beta] as $i => $team) {
            $tokens = array_map(static fn (array $m): string => $m[1], $team['members']);
            $cadres = array_keys($tokens);
            foreach ($cadres as $j => $cadre) {
                $verifier = $tokens[$cadres[($j + 1) % 4]];
                for ($k = 0; $k < 3; $k++) {
                    $id = $this->as($tokens[$cadre])->postJson('/api/v1/efc/team/contributions', [
                        'category' => ['design', 'integration', 'testing', 'fabrication'][$j],
                        'title' => "{$cadre} work {$k}",
                        'description' => 'Detailed description of the work done on the prototype this session.',
                        'evidence_url' => 'https://example.com/photo.jpg',
                        'hours' => $i === 1 && $cadre === 'craftsman' ? 2 : 6,
                        'worked_on' => now()->format('Y-m-d'),
                    ])->assertCreated()->json('id');
                    $this->as($verifier)->postJson("/api/v1/efc/team/contributions/{$id}/verify")->assertOk();
                }
            }
            foreach ($edition->milestoneKeys() as $key) {
                $this->as($tokens['technician'])->putJson("/api/v1/efc/team/milestones/{$key}", ['evidence_url' => 'https://example.com/m.pdf'])->assertCreated();
                $admin()->putJson("/api/v1/efc/admin/teams/{$team['team_id']}/milestones/{$key}/review", ['review_status' => 'accepted'])->assertOk();
            }
            $this->as($tokens['craftsman'])->putJson('/api/v1/efc/team/final', [
                'final_summary' => str_repeat('A working defect detector for a sachet water line. ', 3),
                'bom_cost_ngn' => 250000,
                'local_content_percent' => 70,
                'demo_video_url' => 'https://example.com/demo.mp4',
            ])->assertOk()->assertJsonPath('final_submission.bom_cost_ngn', 250000);
        }

        $this->as($alpha['members']['engineer'][1])->getJson('/api/v1/efc/me')
            ->assertJsonPath('team.balance_index', 1)
            ->assertJsonPath('next_steps', []);

        // 4. Judging: demo test, three judges, vivas for every member.
        $this->moveTo($edition, EditionStatus::Judging);
        $this->as($alpha['members']['engineer'][1])->postJson('/api/v1/efc/team/contributions', [])->assertJsonPath('rule', 'not_building');

        $judges = [];
        foreach (['Engr. Bello', 'Dr. Okafor', 'Mrs. Adeyemi'] as $n => $name) {
            $judges[] = $admin()->postJson('/api/v1/efc/admin/editions/efc-2027/judges', [
                'name' => $name, 'email' => "judge{$n}@example.com", 'affiliation' => 'Nigerian Society of Engineers',
            ])->assertCreated()->json('access_token');
        }
        foreach ([$alpha, $beta] as $team) {
            $admin()->putJson("/api/v1/efc/admin/teams/{$team['team_id']}/demo", ['working_demo' => true])->assertOk();
        }

        $admin()->postJson('/api/v1/efc/admin/editions/efc-2027/publish')->assertJsonPath('rule', 'judging_incomplete');

        foreach ($judges as $token) {
            $this->as($token)->getJson('/api/v1/efc/judge/teams')->assertOk()->assertJsonCount(2);
            foreach ([[$alpha, 8.0], [$beta, 8.5]] as [$team, $mark]) {
                $this->as($token)->putJson("/api/v1/efc/judge/teams/{$team['team_id']}/score", [
                    'functionality' => $mark, 'innovation' => $mark, 'technical_quality' => $mark,
                    'collaboration' => $mark, 'affordability' => $mark, 'scalability' => $mark,
                    'safety_concern' => false,
                ])->assertOk();
                $this->as($token)->putJson("/api/v1/efc/judge/teams/{$team['team_id']}/vivas", [
                    'vivas' => array_map(static fn (array $m): array => [
                        'participant_id' => $m[0]->id,
                        'score' => $m[0]->cadre->value === 'craftsman' ? 9 : 7,
                    ], array_values($team['members'])),
                ])->assertOk()->assertJsonPath('recorded', 4);
            }
        }

        $standings = $admin()->getJson('/api/v1/efc/admin/editions/efc-2027/standings')->assertOk()->json('standings');
        // Beta scored higher with every judge, but its craftsman logged 6 of the
        // team's 60 verified hours: balance 4 x 0.1 = 0.4, collaboration
        // 0.5*8.5 + 0.5*4 = 6.25, total 8.5*8 + 20*0.625 = 80.5.
        // Alpha: every criterion 8, balance 1, collaboration 9, total 82.
        $this->assertSame('Alpha Works', $standings[0]['name']);
        $this->assertEqualsWithDelta(82.0, $standings[0]['total'], 1e-9);
        $this->assertEqualsWithDelta(0.4, $standings[1]['balance_index'], 1e-9);
        $this->assertEqualsWithDelta(6.25, $standings[1]['criteria']['collaboration'], 1e-9);
        $this->assertEqualsWithDelta(80.5, $standings[1]['total'], 1e-9);

        // 5. Publish: awards, certificates, public results.
        $admin()->postJson('/api/v1/efc/admin/editions/efc-2027/publish')
            ->assertOk()
            ->assertJsonPath('awards', 8); // two eligible teams: no third place
        $admin()->postJson('/api/v1/efc/admin/editions/efc-2027/publish')->assertJsonPath('rule', 'not_judging');

        $results = $this->getJson('/api/v1/efc/editions/efc-2027/results')->assertOk();
        $awards = collect($results->json('awards'))->keyBy('award_key');
        $this->assertSame('Alpha Works', $awards['first_place']['team']);
        $this->assertSame('Beta Forge', $awards['second_place']['team']);
        $this->assertArrayNotHasKey('third_place', $awards->all());
        $this->assertSame('Alpha Works', $awards['engineering_family']['team']);
        $this->assertSame('craftsman', $awards['outstanding_craftsman']['cadre']);
        $this->assertSame(['full_name', 'cadre'], array_keys($results->json('standings.0.members.0')));

        // Equal recognition: every member of the winning team holds the same award certificate.
        $alphaIds = array_map(static fn (array $m): int => $m[0]->id, $alpha['members']);
        $this->assertSame(4, Certificate::query()->where('award_key', 'first_place')->whereIn('participant_id', $alphaIds)->count());
        $this->assertSame(8, Certificate::query()->where('kind', 'participation')->count());
        $this->assertSame(8, Certificate::query()->where('kind', 'completion')->count());

        $code = Certificate::query()->where('award_key', 'engineering_family')->firstOrFail()->code;
        $this->getJson('/api/v1/efc/certificates/'.strtolower($code))
            ->assertOk()
            ->assertJsonPath('award', 'Engineering Family Award')
            ->assertJsonPath('team', 'Alpha Works')
            ->assertJsonMissingPath('email');
        $this->getJson('/api/v1/efc/certificates/EFC27-NOPE-NOPE')->assertNotFound();

        $this->as($alpha['members']['craftsman'][1])->getJson('/api/v1/efc/me')
            ->assertJsonPath('edition.status', 'completed')
            ->assertJsonFragment(['award_key' => 'outstanding_craftsman']);

        $admin()->getJson('/api/v1/efc/admin/editions/efc-2027/stats')
            ->assertOk()
            ->assertJsonPath('verified_on_confirmed_team_rate', 1)
            ->assertJsonPath('contributions.verified', 24)
            ->assertJsonPath('teams_by_status.confirmed', 2);
    }
}
