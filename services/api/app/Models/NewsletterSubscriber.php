<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

final class NewsletterSubscriber extends Model
{
    use HasFactory;

    protected $fillable = [
        'email',
        'source',
        'subscribed_at',
        'unsubscribed_at',
    ];

    protected $casts = [
        'subscribed_at' => 'immutable_datetime',
        'unsubscribed_at' => 'immutable_datetime',
    ];

    public function isActive(): bool
    {
        return $this->unsubscribed_at === null;
    }
}
