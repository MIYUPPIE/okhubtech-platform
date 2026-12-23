<?php

declare(strict_types=1);

namespace Tests\Unit\Efc;

use App\Efc\ResultsService;
use App\Models\Efc\Edition;
use Illuminate\Support\Carbon;
use Tests\TestCase;

final class CertificatePrefixTest extends TestCase
{
    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_the_year_is_the_competitions_not_the_records(): void
    {
        Carbon::setTestNow('2026-12-22 10:00:00');
        $edition = new Edition([
            'build_starts_at' => '2027-03-01 09:00:00',
            'demo_day_at' => '2027-05-20 09:00:00',
            'finale_at' => '2028-01-10 09:00:00',
        ]);
        $edition->created_at = Carbon::parse('2026-12-22');

        $this->assertSame('EFC28', ResultsService::certificatePrefix($edition), 'finale decides');

        $edition->finale_at = null;
        $this->assertSame('EFC27', ResultsService::certificatePrefix($edition), 'then demo day');

        $edition->demo_day_at = null;
        $this->assertSame('EFC27', ResultsService::certificatePrefix($edition), 'then build start');

        $edition->build_starts_at = null;
        $this->assertSame('EFC26', ResultsService::certificatePrefix($edition), 'no dates: the year it is published');
    }
}
