<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** A saved copy of a content entry, kept on every change so any edit can be undone. */
final class ContentRevision extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['content_entry_id', 'revision', 'title', 'published', 'data', 'user_id', 'note'];

    protected function casts(): array
    {
        return [
            'data' => 'array',
            'published' => 'boolean',
            'revision' => 'integer',
        ];
    }

    /** @return BelongsTo<ContentEntry, $this> */
    public function entry(): BelongsTo
    {
        return $this->belongsTo(ContentEntry::class, 'content_entry_id');
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
