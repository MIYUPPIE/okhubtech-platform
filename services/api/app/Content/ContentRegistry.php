<?php

declare(strict_types=1);

namespace App\Content;

use InvalidArgumentException;
use RuntimeException;

/**
 * The content collections the site reads from this API, as declared in
 * resources/contracts/content/registry.json.
 *
 * That file is generated from the repository root by
 * scripts/content/build-contract.mjs and committed here so this service
 * deploys on its own.
 */
final class ContentRegistry
{
    /** @var array<string, array<string, mixed>>|null */
    private ?array $collections = null;

    public function __construct(private readonly string $path) {}

    public static function default(): self
    {
        return new self((string) config('okhub.content_contract_path'));
    }

    /** @return array<string, array<string, mixed>> */
    public function all(): array
    {
        if ($this->collections === null) {
            $file = $this->path.'/registry.json';
            if (! is_file($file)) {
                throw new RuntimeException("Content registry missing at {$file}. Run scripts/content/build-contract.mjs.");
            }
            $registry = json_decode((string) file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
            $this->collections = $registry['collections'];
        }

        return $this->collections;
    }

    /** @return list<string> */
    public function names(): array
    {
        return array_keys($this->all());
    }

    public function has(string $name): bool
    {
        return array_key_exists($name, $this->all());
    }

    /** @return array<string, mixed> */
    public function get(string $name): array
    {
        return $this->all()[$name] ?? throw new InvalidArgumentException("Unknown content collection [{$name}].");
    }

    public function isDocument(string $name): bool
    {
        return $this->get($name)['kind'] === 'document';
    }

    /** The field inside an item that is its key, e.g. "slug". Null for documents. */
    public function keyField(string $name): ?string
    {
        return $this->get($name)['key'] ?? null;
    }

    public function titleField(string $name): ?string
    {
        return $this->get($name)['titleField'] ?? null;
    }

    public function isCreatable(string $name): bool
    {
        return (bool) ($this->get($name)['creatable'] ?? false);
    }

    public function label(string $name): string
    {
        return (string) $this->get($name)['label'];
    }

    public function schemaPath(string $name): string
    {
        $this->get($name);

        return $this->path."/schemas/{$name}.schema.json";
    }

    public function rulesPath(): string
    {
        return $this->path.'/rules.json';
    }

    /**
     * The {token} names a document's copy may use (rules.json "tokens",
     * generated from the site's lib/*.ts). Empty for collections without any.
     *
     * @return list<string>
     */
    public function tokens(string $name): array
    {
        $rules = json_decode((string) file_get_contents($this->rulesPath()), true, 512, JSON_THROW_ON_ERROR);

        return array_values($rules['tokens'][$name] ?? []);
    }
}
