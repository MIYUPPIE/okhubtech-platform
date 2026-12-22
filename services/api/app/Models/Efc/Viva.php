<?php

declare(strict_types=1);

namespace App\Models\Efc;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

final class Viva extends Model
{
    protected $table = 'efc_vivas';

    protected $guarded = ['id'];

    protected $casts = [
        'judge_id' => 'integer',
        'participant_id' => 'integer',
        'team_id' => 'integer',
        'score' => 'float'];

    public function judge(): BelongsTo
    {
        return $this->belongsTo(Judge::class);
    }

    public function participant(): BelongsTo
    {
        return $this->belongsTo(Participant::class);
    }

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }
}
