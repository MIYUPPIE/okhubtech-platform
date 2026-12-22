<?php

declare(strict_types=1);

namespace App\Models\Efc;

use Illuminate\Database\Eloquent\Model;

final class Activity extends Model
{
    protected $table = 'efc_activity';

    public const UPDATED_AT = null;

    protected $guarded = ['id'];

    protected $casts = ['meta' => 'array', 'created_at' => 'datetime'];
}
