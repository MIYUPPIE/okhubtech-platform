<?php

declare(strict_types=1);

namespace Tests\Unit\Efc;

use App\Efc\EditionStatus;
use App\Efc\TeamEvaluator;
use App\Efc\TeamStatus;
use PHPUnit\Framework\TestCase;

final class TeamEvaluatorTest extends TestCase
{
    private function member(string $cadre, string $institution, array $overrides = []): array
    {
        return $overrides + [
            'cadre' => $cadre,
            'full_name' => ucfirst($cadre),
            'verification_status' => 'verified',
            'charter_accepted' => true,
            'institution_name' => $institution,
        ];
    }

    private function fullTeam(array $overrides = []): array
    {
        return [
            $this->member('engineer', 'UI'),
            $this->member('technologist', 'Poly Ibadan'),
            $this->member('technician', 'Poly Ibadan'),
            $this->member('craftsman', 'GTC', $overrides),
        ];
    }

    public function test_ready_team_has_no_blockers_and_is_confirmed(): void
    {
        $blockers = TeamEvaluator::blockers($this->fullTeam(), 2);

        $this->assertSame([], $blockers);
        $this->assertSame(TeamStatus::Confirmed, TeamEvaluator::statusFor(TeamStatus::Forming, $blockers));
    }

    public function test_reports_every_reason_a_team_is_not_ready(): void
    {
        $codes = array_column(TeamEvaluator::blockers([
            $this->member('engineer', 'UI', ['verification_status' => 'pending']),
            $this->member('craftsman', 'GTC', ['charter_accepted' => false]),
        ], 2), 'code');

        $this->assertSame(['missing_cadre', 'missing_cadre', 'member_unverified', 'charter_pending'], $codes);
    }

    public function test_institution_diversity_is_enforced_for_full_teams(): void
    {
        $same = array_map(static fn (array $m): array => ['institution_name' => 'Yaba College of Technology'] + $m, $this->fullTeam());

        $this->assertSame('institution_diversity', TeamEvaluator::blockers($same, 2)[0]['code']);
        $this->assertSame([], TeamEvaluator::blockers($same, 1));
    }

    public function test_confirmed_team_drops_back_to_forming_when_a_blocker_appears(): void
    {
        $this->assertSame(TeamStatus::Forming, TeamEvaluator::statusFor(TeamStatus::Confirmed, [['code' => 'x', 'message' => 'y']]));
    }

    public function test_terminal_statuses_are_never_changed(): void
    {
        foreach ([TeamStatus::Incomplete, TeamStatus::Withdrawn, TeamStatus::Disqualified] as $status) {
            $this->assertSame($status, TeamEvaluator::statusFor($status, []));
        }
    }

    public function test_edition_moves_one_step_and_never_skips_or_leaves_completed(): void
    {
        $this->assertTrue(EditionStatus::Draft->canMoveTo(EditionStatus::Registration));
        $this->assertTrue(EditionStatus::TeamFormation->canMoveTo(EditionStatus::Registration));
        $this->assertTrue(EditionStatus::Building->canMoveTo(EditionStatus::Judging));
        $this->assertFalse(EditionStatus::Draft->canMoveTo(EditionStatus::Building));
        $this->assertFalse(EditionStatus::Building->canMoveTo(EditionStatus::TeamFormation));
        $this->assertFalse(EditionStatus::Judging->canMoveTo(EditionStatus::Completed));
        $this->assertFalse(EditionStatus::Completed->canMoveTo(EditionStatus::Draft));
    }
}
