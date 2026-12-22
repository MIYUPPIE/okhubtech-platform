<?php

declare(strict_types=1);

namespace App\Models\Efc;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

final class Certificate extends Model
{
    protected $table = 'efc_certificates';

    protected $guarded = ['id'];

    protected $casts = [
        'edition_id' => 'integer',
        'participant_id' => 'integer',
        'team_id' => 'integer',
        'issued_at' => 'datetime'];

    public function edition(): BelongsTo
    {
        return $this->belongsTo(Edition::class);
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
