<?php

declare(strict_types=1);

namespace Tests\Unit\Efc;

use App\Efc\TeamMatcher;
use PHPUnit\Framework\TestCase;

final class TeamMatcherTest extends TestCase
{
    private int $nextId = 1;

    private function p(string $cadre, string $institution): array
    {
        return ['id' => $this->nextId++, 'cadre' => $cadre, 'institution' => $institution];
    }

    public function test_forms_one_team_per_complete_set_of_cadres(): void
    {
        $pool = [
            $this->p('engineer', 'UI'), $this->p('engineer', 'OAU'),
            $this->p('technologist', 'Poly Ibadan'), $this->p('technologist', 'Fed Poly Ede'),
            $this->p('technician', 'Poly Ibadan'), $this->p('technician', 'Fed Poly Ede'),
            $this->p('craftsman', 'GTC Ibadan'),
        ];

        $result = TeamMatcher::match($pool, 10, 2);

        $this->assertCount(1, $result['teams']);
        $this->assertSame(['engineer', 'technologist', 'technician', 'craftsman'], array_keys($result['teams'][0]));
        $this->assertCount(3, $result['unmatched']);
        $this->assertSame('pool_exhausted', $result['stopped_because']);
    }

    public function test_avoids_putting_two_members_from_one_institution_together(): void
    {
        $pool = [
            $this->p('engineer', 'UI'),
            $this->p('technologist', 'The Polytechnic, Ibadan'),
            $this->p('technologist', 'Fed Poly Ede'),
            $this->p('technician', 'the polytechnic ibadan'),
            $this->p('craftsman', 'GTC Ibadan'),
        ];

        $team = TeamMatcher::match($pool, 10, 2)['teams'][0];

        // The technician (scarce) is placed before the technologist, so the
        // technologist from the same polytechnic is skipped for Ede.
        $this->assertSame(4, $team['technician']);
        $this->assertSame(3, $team['technologist']);
    }

    public function test_respects_hub_capacity(): void
    {
        $pool = [];
        foreach (range(1, 3) as $i) {
            foreach (['engineer', 'technologist', 'technician', 'craftsman'] as $cadre) {
                $pool[] = $this->p($cadre, "{$cadre} school {$i}");
            }
        }

        $result = TeamMatcher::match($pool, 2, 2);

        $this->assertCount(2, $result['teams']);
        $this->assertCount(4, $result['unmatched']);
        $this->assertSame('hub_full', $result['stopped_because']);
    }

    public function test_stops_when_diversity_rule_cannot_be_met(): void
    {
        $pool = [
            $this->p('engineer', 'Same Uni'), $this->p('technologist', 'Same Uni'),
            $this->p('technician', 'Same Uni'), $this->p('craftsman', 'Same Uni'),
        ];

        $result = TeamMatcher::match($pool, 5, 2);

        $this->assertSame([], $result['teams']);
        $this->assertSame([1, 2, 3, 4], $result['unmatched']);
        $this->assertSame('insufficient_institution_diversity', $result['stopped_because']);
    }

    public function test_is_deterministic(): void
    {
        $pool = [];
        foreach (range(1, 5) as $i) {
            foreach (['engineer', 'technologist', 'technician', 'craftsman'] as $cadre) {
                $pool[] = $this->p($cadre, 'School '.($i % 3));
            }
        }

        $this->assertSame(TeamMatcher::match($pool, 10, 2), TeamMatcher::match($pool, 10, 2));
        $this->assertCount(5, TeamMatcher::match($pool, 10, 2)['teams']);
    }

    public function test_empty_pool(): void
    {
        $this->assertSame(['teams' => [], 'unmatched' => [], 'stopped_because' => 'pool_exhausted'], TeamMatcher::match([], 5, 2));
    }

    public function test_zero_capacity_forms_nothing(): void
    {
        $pool = [$this->p('engineer', 'A'), $this->p('technologist', 'B'), $this->p('technician', 'C'), $this->p('craftsman', 'D')];

        $this->assertSame('hub_full', TeamMatcher::match($pool, 0, 2)['stopped_because']);
    }
}
