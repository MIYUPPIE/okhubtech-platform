<?php

declare(strict_types=1);

namespace App\Models\Efc;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

final class Award extends Model
{
    protected $table = 'efc_awards';

    protected $guarded = ['id'];

    protected $casts = [
        'edition_id' => 'integer',
        'team_id' => 'integer',
        'participant_id' => 'integer',
        'basis' => 'float'];

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    public function participant(): BelongsTo
    {
        return $this->belongsTo(Participant::class);
    }
}
