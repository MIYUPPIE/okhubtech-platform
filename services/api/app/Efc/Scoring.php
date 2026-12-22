<?php

declare(strict_types=1);

namespace App\Efc;

/**
 * Turns judges' scores, vivas and contribution logs into standings and
 * awards. Pure and deterministic: no database, no clock.
 *
 * Team input:
 *   team_id, name, final_submitted (bool), final_submitted_at (?string, sortable),
 *   milestones_complete (bool), working_demo (?bool), safety_cleared (bool),
 *   bom_cost (?int), budget_cap (?int),
 *   scores: list<array{functionality,innovation,technical_quality,collaboration,affordability,scalability: float, safety_concern: bool}>,
 *   members: list<array{participant_id:int, full_name:string, cadre:string, verified_hours:float, verified_contributions:int, vivas: list<float>}>
 *
 * Settings: weights (criterion => int), blend {judges, balance}, min_judges,
 *   min_contributions, viva_pass_mark
 */
final class Scoring
{
    public const CRITERIA = ['functionality', 'innovation', 'technical_quality', 'collaboration', 'affordability', 'scalability'];

    /**
     * @param  list<array<string, mixed>>  $teams
     * @param  array<string, mixed>  $settings
     * @return list<array<string, mixed>>
     */
    public static function standings(array $teams, array $settings): array
    {
        $rows = array_map(static fn (array $team): array => self::scoreTeam($team, $settings), $teams);

        usort($rows, static function (array $a, array $b): int {
            return [
                $b['eligible'],
                round($b['total'], 4),
                round($b['criteria']['functionality'], 4),
                round($b['criteria']['collaboration'], 4),
                round($b['criteria']['affordability'], 4),
            ] <=> [
                $a['eligible'],
                round($a['total'], 4),
                round($a['criteria']['functionality'], 4),
                round($a['criteria']['collaboration'], 4),
                round($a['criteria']['affordability'], 4),
            ]
                ?: self::nullsLast($a['final_submitted_at'], $b['final_submitted_at'])
                ?: $a['team_id'] <=> $b['team_id'];
        });

        $rank = 0;
        foreach ($rows as &$row) {
            $row['rank'] = $row['eligible'] ? ++$rank : null;
        }
        unset($row);

        return $rows;
    }

    /**
     * @param  list<array<string, mixed>>  $standings  output of standings()
     * @return list<array{award:string, team_id:int, participant_id:?int, basis:float}>
     */
    public static function awards(array $standings): array
    {
        $awards = [];
        $eligible = array_values(array_filter($standings, static fn (array $r): bool => $r['eligible']));

        foreach (['first_place', 'second_place', 'third_place'] as $i => $award) {
            if (isset($eligible[$i])) {
                $awards[] = ['award' => $award, 'team_id' => $eligible[$i]['team_id'], 'participant_id' => null, 'basis' => $eligible[$i]['total']];
            }
        }

        $family = self::best($eligible, static fn (array $r): array => [
            round($r['criteria']['collaboration'], 4), round($r['balance_index'], 4), round($r['total'], 4), -$r['team_id'],
        ]);
        if ($family !== null) {
            $awards[] = ['award' => 'engineering_family', 'team_id' => $family['team_id'], 'participant_id' => null, 'basis' => $family['criteria']['collaboration']];
        }

        $local = self::best($eligible, static fn (array $r): array => [
            round($r['criteria']['affordability'], 4), round($r['total'], 4), -$r['team_id'],
        ]);
        if ($local !== null) {
            $awards[] = ['award' => 'best_local_content', 'team_id' => $local['team_id'], 'participant_id' => null, 'basis' => $local['criteria']['affordability']];
        }

        foreach (Cadre::values() as $cadre) {
            $candidates = [];
            foreach ($standings as $row) {
                if (! $row['final_submitted'] || $row['working_demo'] !== true || $row['pending']) {
                    continue;
                }
                foreach ($row['members'] as $member) {
                    if ($member['cadre'] === $cadre && $member['meets_individual_bar']) {
                        $candidates[] = $member + ['team_id' => $row['team_id']];
                    }
                }
            }
            $winner = self::best($candidates, static fn (array $m): array => [
                round((float) $m['viva_average'], 4), round($m['verified_hours'], 4), -$m['participant_id'],
            ]);
            if ($winner !== null) {
                $awards[] = ['award' => "outstanding_{$cadre}", 'team_id' => $winner['team_id'], 'participant_id' => $winner['participant_id'], 'basis' => (float) $winner['viva_average']];
            }
        }

        return $awards;
    }

    /**
     * 4 x the smallest member share of verified hours, capped at 1.
     * Equal shares score 1. A member with no verified work scores 0.
     *
     * @param  list<float>  $hours  one entry per cadre seat
     */
    public static function balanceIndex(array $hours, int $seats = 4): float
    {
        $total = array_sum($hours);
        if ($total <= 0 || count($hours) < $seats) {
            return 0.0;
        }

        return min(1.0, $seats * (min($hours) / $total));
    }

    /**
     * @param  array<string, mixed>  $team
     * @param  array<string, mixed>  $settings
     * @return array<string, mixed>
     */
    private static function scoreTeam(array $team, array $settings): array
    {
        $scores = $team['scores'];
        $judgeCount = count($scores);

        $criteria = [];
        foreach (self::CRITERIA as $criterion) {
            $criteria[$criterion] = $judgeCount === 0
                ? 0.0
                : array_sum(array_map(static fn (array $s): float => (float) $s[$criterion], $scores)) / $judgeCount;
        }

        $hoursBySeat = [];
        foreach (Cadre::values() as $cadre) {
            $hoursBySeat[$cadre] = 0.0;
        }

        $members = [];
        foreach ($team['members'] as $member) {
            $vivas = array_map('floatval', $member['vivas']);
            $vivaAverage = $vivas === [] ? null : array_sum($vivas) / count($vivas);
            $meetsBar = $member['verified_contributions'] >= $settings['min_contributions']
                && $vivaAverage !== null
                && $vivaAverage >= $settings['viva_pass_mark'];
            $hoursBySeat[$member['cadre']] = (float) $member['verified_hours'];
            $members[] = [
                'participant_id' => $member['participant_id'],
                'full_name' => $member['full_name'],
                'cadre' => $member['cadre'],
                'verified_hours' => (float) $member['verified_hours'],
                'verified_contributions' => (int) $member['verified_contributions'],
                'viva_average' => $vivaAverage === null ? null : round($vivaAverage, 2),
                'viva_count' => count($vivas),
                'meets_individual_bar' => $meetsBar,
            ];
        }

        $balance = self::balanceIndex(array_values($hoursBySeat));
        $judgesCollaboration = $criteria['collaboration'];
        $criteria['collaboration'] = $settings['blend']['judges'] * $judgesCollaboration
            + $settings['blend']['balance'] * ($balance * 10);

        $total = 0.0;
        foreach (self::CRITERIA as $criterion) {
            $total += $settings['weights'][$criterion] * $criteria[$criterion] / 10;
        }

        $reasons = [];
        $pending = $judgeCount < $settings['min_judges'];
        if ($pending) {
            $reasons[] = ['code' => 'judges_pending', 'message' => "Needs {$settings['min_judges']} judges' scores, has {$judgeCount}."];
        }
        if (! $team['final_submitted']) {
            $reasons[] = ['code' => 'no_final_submission', 'message' => 'No final submission.'];
        }
        if (! $team['milestones_complete']) {
            $reasons[] = ['code' => 'milestones_incomplete', 'message' => 'Not every milestone was accepted.'];
        }
        if ($team['working_demo'] !== true) {
            $reasons[] = ['code' => 'no_working_demo', 'message' => 'The prototype did not pass the live working test.'];
        }
        $flagged = count(array_filter($scores, static fn (array $s): bool => (bool) $s['safety_concern']));
        if ($flagged > 0 && ! $team['safety_cleared']) {
            $reasons[] = ['code' => 'safety_concern', 'message' => "{$flagged} judge(s) flagged a safety concern that the organisers have not cleared."];
        }
        if ($team['budget_cap'] !== null && ($team['bom_cost'] === null || $team['bom_cost'] > $team['budget_cap'])) {
            $reasons[] = ['code' => 'over_budget', 'message' => 'Bill of materials is missing or above the challenge budget cap.'];
        }
        foreach ($members as $member) {
            if ($member['verified_contributions'] < $settings['min_contributions']) {
                $reasons[] = [
                    'code' => 'member_contributions',
                    'message' => "{$member['full_name']} ({$member['cadre']}) has {$member['verified_contributions']} of {$settings['min_contributions']} verified contributions.",
                ];
            }
            if ($member['viva_average'] === null || $member['viva_average'] < $settings['viva_pass_mark']) {
                $reasons[] = [
                    'code' => 'member_viva',
                    'message' => "{$member['full_name']} ({$member['cadre']}) did not reach the individual viva pass mark.",
                ];
            }
        }
        if (count($members) < count(Cadre::cases())) {
            $reasons[] = ['code' => 'missing_cadre', 'message' => 'The team does not have all four cadres.'];
        }

        return [
            'team_id' => $team['team_id'],
            'name' => $team['name'],
            'judge_count' => $judgeCount,
            'criteria' => array_map(static fn (float $v): float => round($v, 2), $criteria),
            'judges_collaboration' => round($judgesCollaboration, 2),
            'balance_index' => round($balance, 4),
            'total' => round($total, 2),
            'eligible' => $reasons === [],
            'pending' => $pending,
            'reasons' => $reasons,
            'final_submitted' => (bool) $team['final_submitted'],
            'final_submitted_at' => $team['final_submitted_at'],
            'working_demo' => $team['working_demo'],
            'members' => $members,
        ];
    }

    /**
     * @template T of array
     *
     * @param  list<T>  $items
     * @param  callable(T): array<int, float|int>  $key  larger is better
     * @return T|null
     */
    private static function best(array $items, callable $key): ?array
    {
        $best = null;
        $bestKey = null;
        foreach ($items as $item) {
            $k = $key($item);
            if ($best === null || $k > $bestKey) {
                $best = $item;
                $bestKey = $k;
            }
        }

        return $best;
    }

    private static function nullsLast(?string $a, ?string $b): int
    {
        if ($a === $b) {
            return 0;
        }
        if ($a === null) {
            return 1;
        }
        if ($b === null) {
            return -1;
        }

        return $a <=> $b;
    }
}
