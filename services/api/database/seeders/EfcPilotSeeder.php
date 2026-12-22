<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Efc\EditionStatus;
use App\Models\Efc\Edition;
use Illuminate\Database\Seeder;

/**
 * The inaugural pilot: one hub (Ibadan), 20 teams, 80 students, one
 * real-world challenge. Created as a draft so organisers set dates and a
 * budget cap before opening registration. Safe to run more than once.
 *
 *   php artisan db:seed --class=EfcPilotSeeder
 */
final class EfcPilotSeeder extends Seeder
{
    public function run(): void
    {
        $edition = Edition::query()->firstOrCreate(
            ['slug' => 'efc-2027-pilot'],
            [
                ...config('efc.defaults'),
                'name' => 'Engineering Family Challenge 2027 (Pilot)',
                'summary' => 'Twenty teams of four students: an engineer, a technologist, a technician and a craftsman, from different institutions, build one working solution to a real problem in small-scale manufacturing.',
                'status' => EditionStatus::Draft,
                'rubric' => config('efc.rubric'),
                'milestones' => config('efc.milestones'),
            ],
        );

        $edition->hubs()->firstOrCreate(['slug' => 'ibadan'], [
            'name' => 'OKHub Ibadan',
            'city' => 'Ibadan',
            'state' => 'Oyo',
            'team_capacity' => 20,
        ]);

        $edition->challenges()->firstOrCreate(['slug' => 'smart-small-factory'], [
            'title' => 'Intelligent manufacturing for small industries',
            'problem' => 'Small Nigerian manufacturers lose output to undetected defects, unplanned machine downtime and production they cannot measure.',
            'brief' => 'Build an affordable system that monitors a real small-factory production step, detects defects or abnormal machine behaviour, and alerts the operator. It must run on site, on unreliable power, and be maintainable by a local technician.',
            'requirements' => [
                'Works live on a physical production task during the demo.',
                'Detects at least one defect type or machine fault automatically.',
                'Alerts the operator on site (light, sound or phone).',
                'Survives a power interruption without losing its data.',
                'Frame, mounts or enclosure fabricated by the team.',
                'Can be repaired with parts available in a Nigerian market.',
            ],
        ]);
    }
}
