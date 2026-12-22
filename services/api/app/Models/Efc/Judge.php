<?php

declare(strict_types=1);

namespace App\Models\Efc;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

final class Judge extends Model
{
    protected $table = 'efc_judges';

    protected $guarded = ['id'];

    protected $casts = [
        'edition_id' => 'integer',
    ];

    protected $hidden = ['token_hash'];

    public function edition(): BelongsTo
    {
        return $this->belongsTo(Edition::class);
    }
}
