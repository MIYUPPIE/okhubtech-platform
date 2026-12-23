<?php

declare(strict_types=1);

namespace Tests\Feature\Efc;

use App\Efc\EditionStatus;
use App\Models\Efc\Contribution;
use App\Models\Efc\Edition;
use App\Models\Efc\Score;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

final class BuildAndJudgingRulesTest extends TestCase
{
    use EfcFixtures;
    use RefreshDatabase;

    private Edition $ed;

    private array $team;

    protected function setUp(): void
    {
        parent::setUp();
        $this->setUpEfc();
        $this->ed = $this->edition();
        $this->team = $this->confirmedTeam($this->ed);
        $this->moveTo($this->ed, EditionStatus::TeamFormation);
        $this->moveTo($this->ed, EditionStatus::Building);
    }

    private function token(string $cadre): string
    {
        return $this->team['members'][$cadre][1];
    }

    private function log(string $cadre, array $overrides = []): TestResponse
    {
        return $this->as($this->token($cadre))->postJson('/api/v1/efc/team/contributions', $overrides + [
            'category' => 'fabrication',
            'title' => 'Welded the frame',
            'description' => 'Cut, squared and welded the 40mm angle-iron frame.',
            'evidence_url' => 'https://example.com/frame.jpg',
            'hours' => 4,
            'worked_on' => now()->format('Y-m-d'),
        ]);
    }

    public function test_nobody_verifies_their_own_work_and_nothing_is_verified_twice(): void
    {
        $id = $this->log('craftsman')->assertCreated()->json('id');

        $this->as($this->token('craftsman'))->postJson("/api/v1/efc/team/contributions/{$id}/verify")
            ->assertJsonPath('rule', 'self_verification');
        $this->as($this->token('engineer'))->postJson("/api/v1/efc/team/contributions/{$id}/verify")->assertOk();
        $this->as($this->token('technician'))->postJson("/api/v1/efc/team/contributions/{$id}/verify")
            ->assertJsonPath('rule', 'already_verified');
    }

    public function test_other_teams_cannot_verify_your_work(): void
    {
        $id = $this->log('craftsman')->json('id');
        $edition = $this->edition(EditionStatus::Registration);
        $outsider = $this->confirmedTeam($edition, 'Outsiders');

        $this->as($outsider['members']['engineer'][1])->postJson("/api/v1/efc/team/contributions/{$id}/verify")
            ->assertJsonPath('rule', 'not_building');
        $this->assertNull(Contribution::query()->find($id)->verified_at);
    }

    public function test_contribution_hours_are_capped_and_dates_cannot_be_in_the_future(): void
    {
        $this->log('craftsman', ['hours' => 13])->assertJsonValidationErrors(['hours']);
        $this->log('craftsman', ['worked_on' => now()->addDay()->format('Y-m-d')])->assertJsonValidationErrors(['worked_on']);
        $this->log('craftsman', ['category' => 'vibes'])->assertJsonValidationErrors(['category']);
    }

    public function test_milestones_can_be_resubmitted_until_accepted(): void
    {
        $url = '/api/v1/efc/team/milestones/design_review';
        $this->as($this->token('engineer'))->putJson($url, ['evidence_url' => 'https://example.com/v1.pdf'])->assertCreated();
        $this->withToken(self::ADMIN)->putJson("/api/v1/efc/admin/teams/{$this->team['team_id']}/milestones/design_review/review", ['review_status' => 'revision_requested'])
            ->assertJsonValidationErrors(['note']);
        $this->withToken(self::ADMIN)->putJson("/api/v1/efc/admin/teams/{$this->team['team_id']}/milestones/design_review/review", [
            'review_status' => 'revision_requested', 'note' => 'Add the load calculation.',
        ])->assertOk();
        $this->as($this->token('engineer'))->putJson($url, ['evidence_url' => 'https://example.com/v2.pdf'])->assertOk()->assertJsonPath('review_status', 'pending');
        $this->withToken(self::ADMIN)->putJson("/api/v1/efc/admin/teams/{$this->team['team_id']}/milestones/design_review/review", ['review_status' => 'accepted'])->assertOk();
        $this->as($this->token('engineer'))->putJson($url, ['evidence_url' => 'https://example.com/v3.pdf'])->assertJsonPath('rule', 'milestone_accepted');
        $this->as($this->token('engineer'))->putJson('/api/v1/efc/team/milestones/not_a_milestone', ['evidence_url' => 'https://example.com/x.pdf'])->assertNotFound();
    }

    public function test_judging_rules(): void
    {
        $teamId = $this->team['team_id'];
        $conflicted = $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/editions/{$this->ed->slug}/judges", [
            'name' => 'Prof. Ade', 'email' => 'ade@example.com', 'affiliation' => 'university of ibadan',
        ])->json('access_token');
        $fair = $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/editions/{$this->ed->slug}/judges", [
            'name' => 'Engr. Musa', 'email' => 'musa@example.com', 'affiliation' => 'Dangote Group',
        ])->json('access_token');
        $score = ['functionality' => 7, 'innovation' => 7, 'technical_quality' => 7, 'collaboration' => 7, 'affordability' => 7, 'scalability' => 7, 'safety_concern' => false];

        $this->as($fair)->putJson("/api/v1/efc/judge/teams/{$teamId}/score", $score)->assertJsonPath('rule', 'not_judging');

        $this->moveTo($this->ed, EditionStatus::Judging);

        $this->as($conflicted)->getJson('/api/v1/efc/judge/teams')->assertJsonPath('0.conflict_of_interest', true);
        $this->as($conflicted)->putJson("/api/v1/efc/judge/teams/{$teamId}/score", $score)->assertForbidden()->assertJsonPath('rule', 'conflict_of_interest');
        $this->as($fair)->putJson("/api/v1/efc/judge/teams/{$teamId}/score", ['functionality' => 11] + $score)->assertJsonValidationErrors(['functionality']);
        $this->as($fair)->putJson("/api/v1/efc/judge/teams/{$teamId}/score", $score)->assertOk();
        $this->as($fair)->putJson("/api/v1/efc/judge/teams/{$teamId}/score", ['functionality' => 9] + $score)->assertOk()->assertJsonPath('functionality', 9);
        $this->assertSame(1, Score::query()->count(), 'rescoring updates, never duplicates');

        // A judge sees only their own previous marks, to edit rather than reset them.
        $this->as($fair)->getJson('/api/v1/efc/judge/teams')
            ->assertJsonPath('0.scored', true)
            ->assertJsonPath('0.my_score.functionality', 9)
            ->assertJsonPath('0.my_vivas', []);
        $this->as($conflicted)->getJson('/api/v1/efc/judge/teams')->assertJsonPath('0.my_score', null);

        $this->as($fair)->putJson("/api/v1/efc/judge/teams/{$teamId}/vivas", ['vivas' => [['participant_id' => 999999, 'score' => 8]]])
            ->assertJsonPath('rule', 'not_a_member');
    }

    public function test_safety_flag_blocks_a_prize_until_organisers_clear_it(): void
    {
        $this->moveTo($this->ed, EditionStatus::Judging);
        $judge = $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/editions/{$this->ed->slug}/judges", ['name' => 'J', 'email' => 'j@example.com'])->json('access_token');
        $this->as($judge)->putJson("/api/v1/efc/judge/teams/{$this->team['team_id']}/score", [
            'functionality' => 7, 'innovation' => 7, 'technical_quality' => 7, 'collaboration' => 7, 'affordability' => 7, 'scalability' => 7, 'safety_concern' => true,
        ])->assertOk();

        $reasons = fn (): array => array_column($this->withToken(self::ADMIN)->getJson("/api/v1/efc/admin/editions/{$this->ed->slug}/standings")->json('standings.0.reasons'), 'code');
        $this->assertContains('safety_concern', $reasons());
        $this->withToken(self::ADMIN)->putJson("/api/v1/efc/admin/teams/{$this->team['team_id']}/safety", ['safety_cleared' => true])->assertOk();
        $this->assertNotContains('safety_concern', $reasons());
    }

    public function test_disqualified_teams_leave_the_standings(): void
    {
        $this->withToken(self::ADMIN)->putJson("/api/v1/efc/admin/teams/{$this->team['team_id']}/status", ['status' => 'disqualified'])
            ->assertJsonValidationErrors(['reason']);
        $this->withToken(self::ADMIN)->putJson("/api/v1/efc/admin/teams/{$this->team['team_id']}/status", ['status' => 'disqualified', 'reason' => 'Bought a finished product.'])
            ->assertOk()
            ->assertJsonPath('status', 'disqualified');

        $this->withToken(self::ADMIN)->getJson("/api/v1/efc/admin/editions/{$this->ed->slug}/standings")->assertJsonPath('standings', []);
        $this->log('engineer')->assertJsonPath('rule', 'team_not_competing');
    }

    public function test_organisers_can_remove_a_false_contribution(): void
    {
        $id = $this->log('craftsman')->json('id');

        $this->withToken(self::ADMIN)->deleteJson("/api/v1/efc/admin/contributions/{$id}")->assertOk();
        $this->assertNull(Contribution::query()->find($id));
    }

    public function test_edition_status_only_moves_one_step_and_completed_needs_publish(): void
    {
        $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/editions/{$this->ed->slug}/status", ['status' => 'registration'])
            ->assertJsonPath('rule', 'invalid_transition');
        $this->withToken(self::ADMIN)->postJson("/api/v1/efc/admin/editions/{$this->ed->slug}/status", ['status' => 'completed'])
            ->assertJsonPath('rule', 'use_publish');
        $this->getJson("/api/v1/efc/editions/{$this->ed->slug}/results")->assertNotFound();
    }
}
