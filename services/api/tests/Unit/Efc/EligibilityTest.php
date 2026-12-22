<?php

declare(strict_types=1);

namespace Tests\Unit\Efc;

use App\Efc\Eligibility;
use DateTimeImmutable;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class EligibilityTest extends TestCase
{
    private const RULES = ['min_age' => 15, 'max_age' => 35, 'guardian_consent_under' => 18];

    private array $programmes;

    protected function setUp(): void
    {
        $this->programmes = (require __DIR__.'/../../../config/efc.php')['programmes'];
    }

    private function applicant(array $overrides = []): array
    {
        return $overrides + [
            'cadre' => 'technician',
            'programme' => 'nd',
            'institution_type' => 'polytechnic',
            'date_of_birth' => '2005-03-10',
            'study_status' => 'current_student',
            'completion_year' => 2027,
        ];
    }

    private function check(array $overrides = []): array
    {
        return Eligibility::check($this->applicant($overrides), self::RULES, $this->programmes, new DateTimeImmutable('2026-12-22'));
    }

    public function test_a_valid_student_is_eligible(): void
    {
        $this->assertSame([], $this->check());
    }

    /** @return array<string, array{string, string, string}> */
    public static function programmeCadres(): array
    {
        return [
            'B.Eng is an engineer' => ['beng', 'engineer', 'university'],
            'HND is a technologist' => ['hnd', 'technologist', 'polytechnic'],
            'B.Tech is a technologist' => ['btech', 'technologist', 'university'],
            'ND is a technician' => ['nd', 'technician', 'monotechnic'],
            'NTC is a craftsman' => ['ntc', 'craftsman', 'technical_college'],
            'NSQ at a VEI is a craftsman' => ['nsq', 'craftsman', 'vocational_enterprise_institution'],
            'apprentice in a workshop is a craftsman' => ['apprenticeship', 'craftsman', 'workshop'],
        ];
    }

    #[DataProvider('programmeCadres')]
    public function test_each_programme_leads_to_its_cadre(string $programme, string $cadre, string $institutionType): void
    {
        $this->assertSame([], $this->check(['programme' => $programme, 'cadre' => $cadre, 'institution_type' => $institutionType]));
    }

    public function test_a_student_cannot_claim_a_cadre_their_programme_does_not_lead_to(): void
    {
        $errors = $this->check(['programme' => 'nd', 'cadre' => 'engineer']);

        $this->assertArrayHasKey('cadre', $errors);
        $this->assertStringContainsString('technician', $errors['cadre']);
    }

    public function test_programme_must_be_offered_at_the_institution_type(): void
    {
        $this->assertArrayHasKey('institution_type', $this->check(['programme' => 'beng', 'cadre' => 'engineer', 'institution_type' => 'technical_college']));
    }

    public function test_unknown_programme_is_rejected(): void
    {
        $this->assertArrayHasKey('programme', $this->check(['programme' => 'phd']));
    }

    public function test_only_craftsmen_register_as_apprentices(): void
    {
        $this->assertArrayHasKey('study_status', $this->check(['study_status' => 'apprentice']));
        $this->assertSame([], $this->check([
            'study_status' => 'apprentice', 'cadre' => 'craftsman', 'programme' => 'apprenticeship',
            'institution_type' => 'workshop', 'completion_year' => null,
        ]));
    }

    public function test_completion_year_rules(): void
    {
        $this->assertArrayHasKey('completion_year', $this->check(['completion_year' => 2025]));
        $this->assertSame([], $this->check(['study_status' => 'recent_graduate', 'completion_year' => 2025]));
        $this->assertArrayHasKey('completion_year', $this->check(['study_status' => 'recent_graduate', 'completion_year' => 2023]));
        $this->assertArrayHasKey('completion_year', $this->check(['study_status' => 'recent_graduate', 'completion_year' => 2027]));
    }

    public function test_age_limits_are_inclusive_on_the_birthday(): void
    {
        $this->assertArrayHasKey('date_of_birth', $this->check(['date_of_birth' => '2011-12-23']));
        $this->assertArrayHasKey('guardian_consent', $this->check(['date_of_birth' => '2011-12-22']));
        $this->assertSame([], $this->check(['date_of_birth' => '1991-12-22']));
        $this->assertArrayHasKey('date_of_birth', $this->check(['date_of_birth' => '1990-12-21']));
    }

    public function test_minors_need_guardian_name_phone_and_consent(): void
    {
        $minor = ['date_of_birth' => '2010-01-01'];
        $this->assertArrayHasKey('guardian_consent', $this->check($minor));
        $this->assertArrayHasKey('guardian_consent', $this->check($minor + ['guardian_consent' => true, 'guardian_name' => 'Mrs Ade']));
        $this->assertSame([], $this->check($minor + ['guardian_consent' => true, 'guardian_name' => 'Mrs Ade', 'guardian_phone' => '08030000000']));
    }

    public function test_malformed_birth_date_is_rejected(): void
    {
        $this->assertArrayHasKey('date_of_birth', $this->check(['date_of_birth' => '10/03/2005']));
    }
}
