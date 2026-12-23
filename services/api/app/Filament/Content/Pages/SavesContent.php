<?php

declare(strict_types=1);

namespace App\Filament\Content\Pages;

use App\Content\ContentNormalizer;
use App\Content\ContentRepository;
use App\Content\InvalidContent;
use App\Models\ContentEntry;
use Filament\Notifications\Notification;

/**
 * Saving goes through ContentRepository, never straight to the model, so the
 * contract is checked, a revision is kept and the public cache is cleared.
 * A refusal lists every problem and keeps the form as it was.
 */
trait SavesContent
{
    /** @param array<string, mixed> $state */
    protected function saveContent(array $state, ?ContentEntry $existing): ContentEntry
    {
        $resource = static::getResource();
        $collection = $resource::collection();
        $data = app(ContentNormalizer::class)->normalize($collection, (array) ($state['data'] ?? []));

        try {
            return app(ContentRepository::class)->save(
                $collection,
                $data,
                $existing,
                (bool) ($state['published'] ?? true),
                null,
                auth()->id(),
                $existing === null ? 'created' : 'edited',
            );
        } catch (InvalidContent $e) {
            Notification::make()
                ->danger()
                ->title('Not saved: the site would refuse this content')
                ->body(implode("\n", array_map(fn (string $p): string => "- {$p}", $e->problems)))
                ->persistent()
                ->send();
            $this->halt();
        }
    }
}
