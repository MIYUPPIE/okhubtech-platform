<?php

declare(strict_types=1);

namespace App\Models\Efc;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

final class Contribution extends Model
{
    protected $table = 'efc_contributions';

    protected $guarded = ['id'];

    protected $casts = [
        'team_id' => 'integer',
        'participant_id' => 'integer',
        'verified_by_participant_id' => 'integer',
        'hours' => 'float', 'worked_on' => 'date', 'verified_at' => 'datetime'];

    public function participant(): BelongsTo
    {
        return $this->belongsTo(Participant::class);
    }

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(Participant::class, 'verified_by_participant_id');
    }
}
