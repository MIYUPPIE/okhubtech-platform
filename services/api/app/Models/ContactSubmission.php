<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

final class ContactSubmission extends Model
{
    use HasFactory;

    /** new: unread. open: someone is on it. handled: answered. spam: ignored. */
    public const STATUSES = ['new', 'open', 'handled', 'spam'];

    protected $fillable = [
        'name',
        'email',
        'phone',
        'organization',
        'interest',
        'message',
        'source',
        'status',
        'notes',
        'handled_at',
        'handled_by',
    ];

    protected $casts = [
        'created_at' => 'immutable_datetime',
        'updated_at' => 'immutable_datetime',
        'handled_at' => 'immutable_datetime',
    ];

    /** The reference the sender was given, e.g. OKH-000042. */
    public function reference(): string
    {
        return 'OKH-'.str_pad((string) $this->id, 6, '0', STR_PAD_LEFT);
    }

    /** @return BelongsTo<User, $this> */
    public function handler(): BelongsTo
    {
        return $this->belongsTo(User::class, 'handled_by');
    }
}
