<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

final class SiteContent extends Model
{
    protected $table = 'site_content';

    protected $fillable = [
        'key',
        'payload',
        'published',
    ];

    protected $casts = [
        'payload' => 'array',
        'published' => 'boolean',
    ];
}
