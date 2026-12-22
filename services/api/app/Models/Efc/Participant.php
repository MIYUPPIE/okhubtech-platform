<?php

declare(strict_types=1);

namespace App\Models\Efc;

use App\Efc\Cadre;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

final class Participant extends Model
{
    protected $table = 'efc_participants';

    protected $guarded = ['id'];

    protected $hidden = ['token_hash'];

    protected $casts = [
        'edition_id' => 'integer',
        'hub_id' => 'integer',
        'team_id' => 'integer',
        'preferred_challenge_id' => 'integer',
        'cadre' => Cadre::class,
        'date_of_birth' => 'date',
        'skills' => 'array',
        'guardian_consent' => 'boolean',
        'matching_opt_in' => 'boolean',
        'withdrawn' => 'boolean',
        'charter_accepted_at' => 'datetime',
        'completion_year' => 'integer',
    ];

    public function edition(): BelongsTo
    {
        return $this->belongsTo(Edition::class);
    }

    public function hub(): BelongsTo
    {
        return $this->belongsTo(Hub::class);
    }

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    public function contributions(): HasMany
    {
        return $this->hasMany(Contribution::class);
    }

    public function vivas(): HasMany
    {
        return $this->hasMany(Viva::class);
    }

    public function isVerified(): bool
    {
        return $this->verification_status === 'verified';
    }
}
