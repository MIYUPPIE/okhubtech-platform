<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Content\ContentRegistry;
use App\Content\ContentRepository;
use App\Content\InvalidContent;
use App\Models\ContentEntry;
use Illuminate\Console\Command;

/**
 * Load the site's current content (database/content/*.json, generated from
 * lib/*.ts) into the database.
 *
 * Safe to run on every deploy: by default it only adds what is missing and
 * never overwrites an edit made in the admin. --force replaces everything
 * with the seed, keeping the old versions in the revision history.
 */
final class ImportContent extends Command
{
    protected $signature = 'okhub:content-import
        {collection?* : Only these collections}
        {--force : Overwrite entries that already exist}';

    protected $description = 'Import the site content seed into the database';

    public function handle(ContentRegistry $registry, ContentRepository $content): int
    {
        $names = $this->argument('collection') ?: $registry->names();
        $failed = false;

        // Products first: practices point at them.
        usort($names, fn (string $a, string $b): int => ($a === 'products' ? 0 : 1) <=> ($b === 'products' ? 0 : 1));

        foreach ($names as $name) {
            if (! $registry->has($name)) {
                $this->error("Unknown collection {$name}");
                $failed = true;

                continue;
            }
            $file = config('okhub.content_seed_path')."/{$name}.json";
            if (! is_file($file)) {
                $this->error("No seed for {$name} at {$file}");
                $failed = true;

                continue;
            }
            $seed = json_decode((string) file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
            $items = $registry->isDocument($name) ? [$seed] : $seed;
            $added = $updated = $kept = 0;

            foreach (array_values($items) as $position => $data) {
                $key = $registry->isDocument($name) ? ContentEntry::DOCUMENT_KEY : (string) ($data[$registry->keyField($name)] ?? '');
                $existing = ContentEntry::query()->inCollection($name)->where('key', $key)->first();
                if ($existing !== null && ! $this->option('force')) {
                    $kept++;

                    continue;
                }
                try {
                    $content->save($name, $data, $existing, $existing?->published ?? true, $position + 1, null, 'import', importing: true);
                    $existing === null ? $added++ : $updated++;
                } catch (InvalidContent $e) {
                    $failed = true;
                    $this->error("{$name}/{$key}: ".implode('; ', $e->problems));
                }
            }
            $this->info(sprintf('%-18s added %d, updated %d, kept %d', $name, $added, $updated, $kept));
        }

        return $failed ? self::FAILURE : self::SUCCESS;
    }
}
