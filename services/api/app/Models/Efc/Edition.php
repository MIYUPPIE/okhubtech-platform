<?php

declare(strict_types=1);

namespace App\Models\Efc;

use App\Efc\EditionStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

final class Edition extends Model
{
    protected $table = 'efc_editions';

    protected $guarded = ['id'];

    protected $casts = [
        'status' => EditionStatus::class,
        'registration_opens_at' => 'datetime',
        'registration_closes_at' => 'datetime',
        'build_starts_at' => 'datetime',
        'demo_day_at' => 'datetime',
        'finale_at' => 'datetime',
        'results_published_at' => 'datetime',
        'viva_pass_mark' => 'float',
        'rubric' => 'array',
        'milestones' => 'array',
    ];

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function challenges(): HasMany
    {
        return $this->hasMany(Challenge::class)->orderBy('id');
    }

    public function hubs(): HasMany
    {
        return $this->hasMany(Hub::class)->orderBy('id');
    }

    public function teams(): HasMany
    {
        return $this->hasMany(Team::class);
    }

    public function participants(): HasMany
    {
        return $this->hasMany(Participant::class);
    }

    public function judges(): HasMany
    {
        return $this->hasMany(Judge::class);
    }

    public function awards(): HasMany
    {
        return $this->hasMany(Award::class);
    }

    /** @return list<string> */
    public function milestoneKeys(): array
    {
        return array_column($this->milestones ?? [], 'key');
    }

    /** @return array{min_age:int, max_age:int, guardian_consent_under:int} */
    public function eligibilityRules(): array
    {
        return [
            'min_age' => (int) $this->min_age,
            'max_age' => (int) $this->max_age,
            'guardian_consent_under' => (int) $this->guardian_consent_under,
        ];
    }

    /** @return array<string, mixed> */
    public function scoringSettings(): array
    {
        return [
            'weights' => array_map(static fn (array $c): int => (int) $c['weight'], $this->rubric),
            'blend' => config('efc.collaboration_blend'),
            'min_judges' => (int) $this->min_judges_per_team,
            'min_contributions' => (int) $this->min_verified_contributions,
            'viva_pass_mark' => (float) $this->viva_pass_mark,
        ];
    }
}
