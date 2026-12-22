<?php

declare(strict_types=1);

namespace Tests\Unit\Efc;

use App\Efc\Scoring;
use PHPUnit\Framework\TestCase;

final class ScoringTest extends TestCase
{
    private const SETTINGS = [
        'weights' => ['functionality' => 25, 'innovation' => 20, 'technical_quality' => 15, 'collaboration' => 20, 'affordability' => 10, 'scalability' => 10],
        'blend' => ['judges' => 0.5, 'balance' => 0.5],
        'min_judges' => 2,
        'min_contributions' => 3,
        'viva_pass_mark' => 5.0,
    ];

    private static function judge(float $all, array $overrides = []): array
    {
        return $overrides + [
            'functionality' => $all, 'innovation' => $all, 'technical_quality' => $all,
            'collaboration' => $all, 'affordability' => $all, 'scalability' => $all,
            'safety_concern' => false,
        ];
    }

    private static function member(int $id, string $cadre, float $hours = 10, int $count = 3, array $vivas = [7, 7]): array
    {
        return ['participant_id' => $id, 'full_name' => "P{$id}", 'cadre' => $cadre, 'verified_hours' => $hours, 'verified_contributions' => $count, 'vivas' => $vivas];
    }

    private static function team(int $id, array $overrides = []): array
    {
        $base = $id * 10;

        return $overrides + [
            'team_id' => $id,
            'name' => "Team {$id}",
            'final_submitted' => true,
            'final_submitted_at' => '2027-03-01 10:00:00.000000',
            'milestones_complete' => true,
            'working_demo' => true,
            'safety_cleared' => false,
            'bom_cost' => 100000,
            'budget_cap' => 200000,
            'scores' => [self::judge(8), self::judge(8)],
            'members' => [
                self::member($base + 1, 'engineer'),
                self::member($base + 2, 'technologist'),
                self::member($base + 3, 'technician'),
                self::member($base + 4, 'craftsman'),
            ],
        ];
    }

    public function test_rubric_weights_add_up_to_100(): void
    {
        $config = require __DIR__.'/../../../config/efc.php';

        $this->assertSame(100, array_sum(array_column($config['rubric'], 'weight')));
        $this->assertSame(Scoring::CRITERIA, array_keys($config['rubric']));
        $this->assertEqualsWithDelta(1.0, array_sum($config['collaboration_blend']), 1e-9);
    }

    public function test_balance_index(): void
    {
        $this->assertSame(1.0, Scoring::balanceIndex([10, 10, 10, 10]));
        $this->assertEqualsWithDelta(0.4, Scoring::balanceIndex([4, 12, 12, 12]), 1e-9);
        $this->assertSame(0.0, Scoring::balanceIndex([0, 10, 10, 10]));
        $this->assertSame(0.0, Scoring::balanceIndex([0, 0, 0, 0]));
        $this->assertEqualsWithDelta(0.8, Scoring::balanceIndex([20, 10, 10, 10]), 1e-9, 'one member doing double also lowers balance');
    }

    public function test_weighted_total_with_perfect_balance(): void
    {
        $row = Scoring::standings([self::team(1)], self::SETTINGS)[0];

        // Every criterion 8, collaboration = 0.5*8 + 0.5*10 = 9.
        $this->assertSame(9.0, $row['criteria']['collaboration']);
        $this->assertSame(82.0, $row['total']);
        $this->assertTrue($row['eligible']);
        $this->assertSame(1, $row['rank']);
    }

    public function test_a_passenger_member_drags_the_collaboration_score_down(): void
    {
        $team = self::team(1);
        $team['members'][3] = self::member(14, 'craftsman', hours: 1);

        $row = Scoring::standings([$team], self::SETTINGS)[0];

        // shares: 1/31 -> index 4/31 = 0.129; collaboration = 4 + 0.645 = 4.65
        $this->assertEqualsWithDelta(0.129, $row['balance_index'], 0.001);
        $this->assertEqualsWithDelta(4.65, $row['criteria']['collaboration'], 0.01);
    }

    public function test_a_working_simple_solution_beats_a_polished_one_that_does_not_work(): void
    {
        $polished = self::team(1, ['scores' => [self::judge(9), self::judge(9)], 'working_demo' => false]);
        $simple = self::team(2, ['scores' => [self::judge(6), self::judge(6)]]);

        $standings = Scoring::standings([$polished, $simple], self::SETTINGS);

        $this->assertSame(2, $standings[0]['team_id']);
        $this->assertSame(1, $standings[0]['rank']);
        $this->assertNull($standings[1]['rank']);
        $this->assertGreaterThan($standings[0]['total'], $standings[1]['total']);
        $this->assertContains('no_working_demo', array_column($standings[1]['reasons'], 'code'));
    }

    public function test_every_prize_gate(): void
    {
        $cases = [
            'no_final_submission' => ['final_submitted' => false, 'final_submitted_at' => null],
            'milestones_incomplete' => ['milestones_complete' => false],
            'no_working_demo' => ['working_demo' => null],
            'safety_concern' => ['scores' => [self::judge(8, ['safety_concern' => true]), self::judge(8)]],
            'over_budget' => ['bom_cost' => 200001],
            'judges_pending' => ['scores' => [self::judge(8)]],
        ];
        foreach ($cases as $code => $overrides) {
            $row = Scoring::standings([self::team(1, $overrides)], self::SETTINGS)[0];
            $this->assertFalse($row['eligible'], $code);
            $this->assertContains($code, array_column($row['reasons'], 'code'), $code);
        }

        $cleared = self::team(1, ['scores' => [self::judge(8, ['safety_concern' => true]), self::judge(8)], 'safety_cleared' => true]);
        $this->assertTrue(Scoring::standings([$cleared], self::SETTINGS)[0]['eligible']);

        $noCap = self::team(1, ['budget_cap' => null, 'bom_cost' => null]);
        $this->assertTrue(Scoring::standings([$noCap], self::SETTINGS)[0]['eligible']);
    }

    public function test_every_member_must_contribute_and_pass_their_viva(): void
    {
        $team = self::team(1);
        $team['members'][2] = self::member(13, 'technician', count: 2);
        $row = Scoring::standings([$team], self::SETTINGS)[0];
        $this->assertContains('member_contributions', array_column($row['reasons'], 'code'));

        $team = self::team(1);
        $team['members'][0] = self::member(11, 'engineer', vivas: [4, 5]);
        $row = Scoring::standings([$team], self::SETTINGS)[0];
        $this->assertContains('member_viva', array_column($row['reasons'], 'code'));

        $team = self::team(1);
        $team['members'][0] = self::member(11, 'engineer', vivas: []);
        $this->assertContains('member_viva', array_column(Scoring::standings([$team], self::SETTINGS)[0]['reasons'], 'code'));
    }

    public function test_ties_break_on_functionality_then_collaboration_then_submission_time(): void
    {
        $a = self::team(1, ['scores' => [self::judge(8, ['functionality' => 7, 'innovation' => 9.25]), self::judge(8, ['functionality' => 7, 'innovation' => 9.25])]]);
        $b = self::team(2);
        $this->assertSame(2, Scoring::standings([$a, $b], self::SETTINGS)[0]['team_id'], 'equal totals, higher functionality wins');

        $early = self::team(3, ['final_submitted_at' => '2027-03-01 09:00:00.000000']);
        $late = self::team(4, ['final_submitted_at' => '2027-03-01 11:00:00.000000']);
        $this->assertSame(3, Scoring::standings([$late, $early], self::SETTINGS)[0]['team_id'], 'earlier submission wins a full tie');
    }

    public function test_awards(): void
    {
        $teams = [
            self::team(1, ['scores' => [self::judge(9), self::judge(9)]]),
            self::team(2, ['scores' => [self::judge(7, ['affordability' => 10]), self::judge(7, ['affordability' => 10])]]),
            self::team(3, ['scores' => [self::judge(6, ['collaboration' => 10]), self::judge(6, ['collaboration' => 10])]]),
            self::team(4, ['scores' => [self::judge(5), self::judge(5)]]),
            self::team(5, ['scores' => [self::judge(10), self::judge(10)], 'working_demo' => false]),
        ];
        // Team 1's balance is weak, so team 3 wins the Engineering Family Award.
        $teams[0]['members'][3] = self::member(14, 'craftsman', hours: 5);
        // Best craftsman by viva.
        $teams[3]['members'][3] = self::member(44, 'craftsman', vivas: [9.5, 9]);
        // A brilliant craftsman whose team's demo failed is not eligible for the individual award.
        $teams[4]['members'][3] = self::member(54, 'craftsman', vivas: [10, 10]);

        $standings = Scoring::standings($teams, self::SETTINGS);
        $awards = [];
        foreach (Scoring::awards($standings) as $award) {
            $awards[$award['award']] = $award['participant_id'] ?? $award['team_id'];
        }

        $this->assertSame(1, $awards['first_place']);
        $this->assertSame(2, $awards['second_place']);
        $this->assertSame(3, $awards['third_place']);
        $this->assertSame(3, $awards['engineering_family']);
        $this->assertSame(2, $awards['best_local_content']);
        $this->assertSame(44, $awards['outstanding_craftsman']);
        $this->assertArrayHasKey('outstanding_engineer', $awards);
        $this->assertCount(9, $awards);
    }

    public function test_no_eligible_teams_means_no_team_awards(): void
    {
        $standings = Scoring::standings([self::team(1, ['working_demo' => false])], self::SETTINGS);

        $this->assertSame([], Scoring::awards($standings));
    }
}
