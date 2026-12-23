<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Cache;

/**
 * @property int $id
 * @property string $collection
 * @property string $key
 * @property string $title
 * @property int $position
 * @property bool $published
 * @property array<string, mixed> $data
 * @property int $revision
 * @property int|null $updated_by
 */
final class ContentEntry extends Model
{
    /** The key a document is stored under. */
    public const DOCUMENT_KEY = 'document';

    protected $fillable = ['collection', 'key', 'title', 'position', 'published', 'data', 'revision', 'updated_by'];

    /** Cache key of the public payload for a collection. */
    public static function cacheKey(string $collection): string
    {
        return 'content:public:'.$collection;
    }

    /** Any change, including a drag-to-reorder in the admin, refreshes what the API serves. */
    protected static function booted(): void
    {
        $forget = fn (self $entry) => Cache::forget(self::cacheKey($entry->collection));
        static::saved($forget);
        static::deleted($forget);
    }

    protected function casts(): array
    {
        return [
            'data' => 'array',
            'published' => 'boolean',
            'position' => 'integer',
            'revision' => 'integer',
        ];
    }

    /** @param Builder<self> $query */
    public function scopeInCollection(Builder $query, string $collection): void
    {
        $query->where('collection', $collection);
    }

    /** @param Builder<self> $query */
    public function scopePublished(Builder $query): void
    {
        $query->where('published', true);
    }

    /** @return HasMany<ContentRevision, $this> */
    public function revisions(): HasMany
    {
        return $this->hasMany(ContentRevision::class)->orderByDesc('revision');
    }

    /** @return BelongsTo<User, $this> */
    public function editor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
