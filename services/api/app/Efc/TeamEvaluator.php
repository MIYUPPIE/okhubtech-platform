<?php

declare(strict_types=1);

namespace App\Efc;

/**
 * Decides whether a team is ready to compete and, if not, exactly why.
 */
final class TeamEvaluator
{
    /**
     * @param  list<array{cadre:string, full_name:string, verification_status:string, charter_accepted:bool, institution_name:string}>  $members
     * @return list<array{code:string, message:string}>
     */
    public static function blockers(array $members, int $minDistinctInstitutions): array
    {
        $blockers = [];
        $present = array_column($members, 'cadre');

        foreach (Cadre::cases() as $cadre) {
            if (! in_array($cadre->value, $present, true)) {
                $blockers[] = ['code' => 'missing_cadre', 'message' => "The team needs a {$cadre->value}."];
            }
        }

        foreach ($members as $member) {
            if ($member['verification_status'] !== 'verified') {
                $blockers[] = [
                    'code' => 'member_unverified',
                    'message' => "{$member['full_name']} ({$member['cadre']}) is waiting for student status verification.",
                ];
            }
            if (! $member['charter_accepted']) {
                $blockers[] = [
                    'code' => 'charter_pending',
                    'message' => "{$member['full_name']} ({$member['cadre']}) has not signed the team charter.",
                ];
            }
        }

        $institutions = array_unique(array_map(
            static fn (array $m): string => Institution::normalize($m['institution_name']),
            $members,
        ));
        if (count($members) === count(Cadre::cases()) && count($institutions) < $minDistinctInstitutions) {
            $blockers[] = [
                'code' => 'institution_diversity',
                'message' => "Members must come from at least {$minDistinctInstitutions} different institutions.",
            ];
        }

        return $blockers;
    }

    public static function statusFor(TeamStatus $current, array $blockers): TeamStatus
    {
        if (! $current->isActive()) {
            return $current;
        }

        return $blockers === [] ? TeamStatus::Confirmed : TeamStatus::Forming;
    }
}
