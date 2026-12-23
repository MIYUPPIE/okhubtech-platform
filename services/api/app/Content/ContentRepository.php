<?php

declare(strict_types=1);

namespace App\Content;

use App\Models\ContentEntry;
use App\Models\ContentRevision;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * The only way content is read for the public site or written by anyone.
 *
 * Every write validates against the contract, bumps the revision, keeps a
 * copy in content_revisions and clears the public cache, inside one
 * transaction. Nothing can be saved that the site would refuse to render.
 */
final class ContentRepository
{
    public function __construct(
        private readonly ContentRegistry $registry,
        private readonly ContentValidator $validator,
    ) {}

    /**
     * What the public API serves for a collection: the published items in
     * order, or the published document. Cached until the next write.
     *
     * @return array{collection: string, kind: string, version: string, updatedAt: string|null, items?: list<array<string, mixed>>, document?: array<string, mixed>|null}
     */
    public function publicPayload(string $collection): array
    {
        $this->registry->get($collection);

        return Cache::rememberForever(ContentEntry::cacheKey($collection), function () use ($collection): array {
            $entries = ContentEntry::query()
                ->inCollection($collection)
                ->published()
                ->orderBy('position')
                ->orderBy('id')
                ->get(['key', 'data', 'revision', 'updated_at']);

            $isDocument = $this->registry->isDocument($collection);
            $payload = [
                'collection' => $collection,
                'kind' => $isDocument ? 'document' : 'collection',
                // Changes whenever any published entry is added, removed or edited.
                'version' => substr(sha1($entries->map(fn ($e) => $e->key.'@'.$e->revision)->implode('|')), 0, 16),
                'updatedAt' => $entries->max('updated_at')?->toIso8601String(),
            ];
            if ($isDocument) {
                $payload['document'] = $entries->first()?->data;
            } else {
                $payload['items'] = $entries->map(fn ($e) => $e->data)->values()->all();
            }

            return $payload;
        });
    }

    /** @return list<string> keys of every entry in a collection, published or not */
    public function keys(string $collection): array
    {
        return ContentEntry::query()->inCollection($collection)->pluck('key')->all();
    }

    /** @return list<string> */
    public function problems(string $collection, array $data, ?ContentEntry $existing = null): array
    {
        $problems = $this->validator->validate($collection, $data, fn (string $c): array => $this->keys($c));

        if ($problems === [] && ! $this->registry->isDocument($collection)) {
            $key = $this->validator->keyOf($collection, $data);
            if ($key === null) {
                $problems[] = $this->registry->keyField($collection).': must be lowercase words joined by hyphens';
            } elseif ($key !== $existing?->key && in_array($key, $this->keys($collection), true)) {
                $problems[] = $this->registry->keyField($collection).": \"{$key}\" is already used";
            } elseif ($existing !== null && $key !== $existing->key && ! $this->registry->isCreatable($collection)) {
                $problems[] = $this->registry->keyField($collection).': cannot be renamed, the site has a page or photo under the old key';
            }
        }

        return $problems;
    }

    /**
     * Create or update one entry. Throws InvalidContent and writes nothing if
     * the content breaks the contract.
     *
     * @param  array<string, mixed>  $data
     */
    public function save(
        string $collection,
        array $data,
        ?ContentEntry $existing = null,
        ?bool $published = null,
        ?int $position = null,
        ?int $userId = null,
        ?string $note = null,
        bool $importing = false,
    ): ContentEntry {
        $this->registry->get($collection);
        if ($existing === null && $this->registry->isDocument($collection)) {
            $existing = ContentEntry::query()->inCollection($collection)->first();
        }
        // Practices and kits need a route or a photo built into the site, so
        // only the seed import may create them; the admin edits what exists.
        if ($existing === null && ! $importing && ! $this->registry->isDocument($collection) && ! $this->registry->isCreatable($collection)) {
            throw new InvalidContent($collection, ['new entries cannot be added here; they need a page or photo built into the site first']);
        }

        $problems = $this->problems($collection, $data, $existing);
        if ($problems !== []) {
            throw new InvalidContent($collection, $problems);
        }

        $entry = DB::transaction(function () use ($collection, $data, $existing, $published, $position, $userId, $note): ContentEntry {
            $key = $this->registry->isDocument($collection)
                ? ContentEntry::DOCUMENT_KEY
                : (string) $this->validator->keyOf($collection, $data);
            $titleField = $this->registry->titleField($collection);
            $title = $titleField !== null ? (string) ($data[$titleField] ?? $key) : $this->registry->label($collection);

            $entry = $existing ?? new ContentEntry([
                'collection' => $collection,
                'revision' => 0,
                'position' => $position ?? ((int) ContentEntry::query()->inCollection($collection)->max('position')) + 1,
            ]);
            $entry->fill([
                'key' => $key,
                'title' => $title,
                'data' => $data,
                'published' => $published ?? $entry->published ?? true,
                'updated_by' => $userId,
            ]);
            if ($position !== null) {
                $entry->position = $position;
            }
            $entry->revision = $entry->revision + 1;
            $entry->save();

            ContentRevision::query()->create([
                'content_entry_id' => $entry->id,
                'revision' => $entry->revision,
                'title' => $entry->title,
                'published' => $entry->published,
                'data' => $data,
                'user_id' => $userId,
                'note' => $note,
            ]);

            return $entry;
        });

        $this->forget($collection);

        return $entry;
    }

    /** Publish or hide an entry without touching its content. */
    public function setPublished(ContentEntry $entry, bool $published, ?int $userId = null): ContentEntry
    {
        return $this->save($entry->collection, $entry->data, $entry, $published, null, $userId, $published ? 'published' : 'hidden');
    }

    /** Put an old revision back, as a new revision. */
    public function restore(ContentRevision $revision, ?int $userId = null): ContentEntry
    {
        $entry = $revision->entry;

        return $this->save($entry->collection, $revision->data, $entry, $revision->published, null, $userId, "restored revision {$revision->revision}");
    }

    public function delete(ContentEntry $entry): void
    {
        if (! $this->registry->isCreatable($entry->collection)) {
            throw new InvalidContent($entry->collection, ['entries here cannot be deleted; hide them instead']);
        }
        $collection = $entry->collection;
        $entry->delete();
        $this->forget($collection);
    }

    /** @param list<int> $orderedIds */
    public function reorder(string $collection, array $orderedIds): void
    {
        DB::transaction(function () use ($collection, $orderedIds): void {
            foreach ($orderedIds as $position => $id) {
                ContentEntry::query()->inCollection($collection)->whereKey($id)->update(['position' => $position + 1]);
            }
        });
        $this->forget($collection);
    }

    public function forget(string $collection): void
    {
        Cache::forget(ContentEntry::cacheKey($collection));
    }
}
