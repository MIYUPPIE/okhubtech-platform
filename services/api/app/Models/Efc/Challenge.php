<?php

declare(strict_types=1);

namespace App\Models\Efc;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

final class Challenge extends Model
{
    protected $table = 'efc_challenges';

    protected $guarded = ['id'];

    protected $casts = [
        'edition_id' => 'integer',
        'requirements' => 'array',
        'budget_cap_ngn' => 'integer',
    ];

    public function edition(): BelongsTo
    {
        return $this->belongsTo(Edition::class);
    }
}
