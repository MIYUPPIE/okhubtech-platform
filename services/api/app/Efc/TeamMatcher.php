<?php

declare(strict_types=1);

namespace App\Efc;

/**
 * Forms balanced teams of four from the matching pool of one build hub.
 *
 * Deterministic: the same pool always yields the same teams.
 *  1. The scarcest cadre is placed first, so it is never stranded.
 *  2. Each further seat goes to the earliest-registered candidate whose
 *     institution is least represented on the team so far.
 *  3. Stops when a cadre runs out, the hub is full, or the next team
 *     cannot meet the institution-diversity rule.
 */
final class TeamMatcher
{
    /** Tie-break order when cadres are equally scarce. */
    private const PRIORITY = ['craftsman', 'technician', 'technologist', 'engineer'];

    /**
     * @param  list<array{id:int, cadre:string, institution:string}>  $pool  in registration order
     * @return array{teams: list<array<string, int>>, unmatched: list<int>, stopped_because: string}
     */
    public static function match(array $pool, int $capacity, int $minDistinctInstitutions): array
    {
        $byCadre = array_fill_keys(self::PRIORITY, []);
        foreach ($pool as $candidate) {
            if (array_key_exists($candidate['cadre'], $byCadre)) {
                $byCadre[$candidate['cadre']][] = $candidate;
            }
        }

        $teams = [];
        $stoppedBecause = 'pool_exhausted';

        while (true) {
            if (count($teams) >= $capacity) {
                $stoppedBecause = 'hub_full';
                break;
            }
            foreach ($byCadre as $candidates) {
                if ($candidates === []) {
                    $stoppedBecause = 'pool_exhausted';
                    break 2;
                }
            }

            $order = self::PRIORITY;
            usort($order, static fn (string $a, string $b): int => [count($byCadre[$a]), array_search($a, self::PRIORITY, true)]
                <=> [count($byCadre[$b]), array_search($b, self::PRIORITY, true)]);

            $trial = $byCadre;
            $team = [];
            $seen = [];
            foreach ($order as $cadre) {
                $bestIndex = 0;
                $bestOverlap = PHP_INT_MAX;
                foreach ($trial[$cadre] as $index => $candidate) {
                    $overlap = $seen[Institution::normalize($candidate['institution'])] ?? 0;
                    if ($overlap < $bestOverlap) {
                        $bestOverlap = $overlap;
                        $bestIndex = $index;
                        if ($overlap === 0) {
                            break;
                        }
                    }
                }
                $chosen = $trial[$cadre][$bestIndex];
                array_splice($trial[$cadre], $bestIndex, 1);
                $team[$cadre] = $chosen['id'];
                $key = Institution::normalize($chosen['institution']);
                $seen[$key] = ($seen[$key] ?? 0) + 1;
            }

            if (count($seen) < $minDistinctInstitutions) {
                $stoppedBecause = 'insufficient_institution_diversity';
                break;
            }

            $byCadre = $trial;
            $teams[] = self::ordered($team);
        }

        $matched = [];
        foreach ($teams as $team) {
            foreach ($team as $id) {
                $matched[$id] = true;
            }
        }
        $unmatched = [];
        foreach ($pool as $candidate) {
            if (! isset($matched[$candidate['id']])) {
                $unmatched[] = $candidate['id'];
            }
        }

        return ['teams' => $teams, 'unmatched' => $unmatched, 'stopped_because' => $stoppedBecause];
    }

    /** @param array<string, int> $team @return array<string, int> */
    private static function ordered(array $team): array
    {
        $out = [];
        foreach (Cadre::values() as $cadre) {
            $out[$cadre] = $team[$cadre];
        }

        return $out;
    }
}
