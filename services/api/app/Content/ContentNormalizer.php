<?php

declare(strict_types=1);

namespace App\Content;

/**
 * Turns what an admin form submits into what the contract expects, guided by
 * the collection's JSON Schema:
 *
 *  - repeater items keyed by random ids become plain lists;
 *  - an optional field left empty (null, "", []) is removed rather than
 *    stored empty, so "no url" is absent, as it is in lib/products.ts;
 *  - numbers typed into text boxes become integers where the schema says so;
 *  - surrounding whitespace is trimmed from every string.
 *
 * Required fields are never removed: an empty one stays empty and the
 * validator reports it by name.
 */
final class ContentNormalizer
{
    /** @var array<string, array<string, mixed>> */
    private array $schemas = [];

    public function __construct(private readonly ContentRegistry $registry) {}

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public function normalize(string $collection, array $data): array
    {
        $schema = $this->schema($collection);
        $root = $this->resolve($schema, $schema);

        return (array) $this->walk($data, $root, $schema);
    }

    private function walk(mixed $value, array $node, array $schema): mixed
    {
        $node = $this->resolve($node, $schema);

        if (isset($node['anyOf'])) {
            $node = $this->pickBranch($value, $node['anyOf'], $schema);
        }

        if (is_string($value)) {
            $value = trim($value);
        }

        $type = $node['type'] ?? null;
        if ($type === 'integer' && is_string($value) && preg_match('/^-?\d+$/', $value) === 1) {
            return (int) $value;
        }
        if ($type === 'integer' && is_float($value) && floor($value) === $value) {
            return (int) $value;
        }

        if ($type === 'array' && is_array($value)) {
            $items = $node['items'] ?? [];
            $out = [];
            foreach (array_values($value) as $item) {
                $item = $this->walk($item, $items, $schema);
                // An empty row in a list of strings is a slip, not content.
                if ($item === '' || $item === null) {
                    continue;
                }
                $out[] = $item;
            }

            return $out;
        }

        if ($type === 'object' && is_array($value)) {
            $properties = $node['properties'] ?? [];
            $required = $node['required'] ?? [];
            $out = [];
            foreach ($value as $key => $inner) {
                if (! array_key_exists($key, $properties)) {
                    // A field the other branch of a union uses (a portfolio
                    // title on a product), left empty by a hidden form input.
                    if ($inner === null || $inner === '' || $inner === []) {
                        continue;
                    }
                    // Anything else unknown stays, so the validator names it.
                    $out[$key] = $inner;

                    continue;
                }
                $inner = $this->walk($inner, $properties[$key], $schema);
                $isEmpty = $inner === null || $inner === '' || $inner === [];
                if ($isEmpty && ! in_array($key, $required, true)) {
                    continue;
                }
                $out[$key] = $inner ?? '';
            }

            return $out;
        }

        return $value;
    }

    /** For a union, the branch whose constant fields (e.g. kind: "product") the value matches. */
    private function pickBranch(mixed $value, array $branches, array $schema): array
    {
        foreach ($branches as $branch) {
            $branch = $this->resolve($branch, $schema);
            $matches = true;
            foreach ($branch['properties'] ?? [] as $key => $prop) {
                if (array_key_exists('const', $prop) && (! is_array($value) || ($value[$key] ?? null) !== $prop['const'])) {
                    $matches = false;
                    break;
                }
            }
            if ($matches) {
                return $branch;
            }
        }

        return $this->resolve($branches[0], $schema);
    }

    private function resolve(array $node, array $schema): array
    {
        while (isset($node['$ref']) && str_starts_with($node['$ref'], '#/definitions/')) {
            $node = $schema['definitions'][substr($node['$ref'], strlen('#/definitions/'))] ?? [];
        }

        return $node;
    }

    /** @return array<string, mixed> */
    private function schema(string $collection): array
    {
        return $this->schemas[$collection] ??= json_decode(
            (string) file_get_contents($this->registry->schemaPath($collection)),
            true,
            512,
            JSON_THROW_ON_ERROR,
        );
    }
}
