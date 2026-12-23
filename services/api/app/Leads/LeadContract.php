<?php

declare(strict_types=1);

namespace App\Leads;

use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use RuntimeException;

/**
 * The lead contract (resources/contracts/leads/lead.schema.json, a copy of
 * the site's contracts/leads/) turned into Laravel validation rules.
 *
 * The rules are generated, not written, so the API cannot accept a field the
 * site does not send or refuse one it does. The site's gate
 * (scripts/verify-leads.mjs) checks the copies are identical and that
 * lib/leads-contract.ts matches the same file.
 *
 * Supported JSON Schema: type string/integer/boolean/array/object, enum,
 * minLength/maxLength, minimum/maximum, minItems/maxItems, pattern,
 * format: email, required, and one conditional form inside a details
 * definition: if { properties: { X: { enum: [...] } } } then { required: [...] }.
 * Anything else throws, so a schema change the translator does not
 * understand fails the tests instead of being silently ignored.
 */
final class LeadContract
{
    /** @var array<string, mixed>|null */
    private ?array $schema = null;

    public function __construct(private readonly ?string $path = null) {}

    /** @return array<string, mixed> */
    public function schema(): array
    {
        if ($this->schema === null) {
            $path = $this->path ?? config('okhub.leads_contract_path');
            $json = is_string($path) && is_file($path) ? file_get_contents($path) : false;
            if ($json === false) {
                throw new RuntimeException("lead contract not found at {$path}");
            }
            $this->schema = json_decode($json, true, 512, JSON_THROW_ON_ERROR);
        }

        return $this->schema;
    }

    /** @return list<string> */
    public function kinds(): array
    {
        return $this->schema()['properties']['kind']['enum'];
    }

    /** "Kit order" for kit_order. */
    public function kindLabel(string $kind): string
    {
        return $this->schema()['properties']['kind']['x-enumLabels'][$kind] ?? Str::headline($kind);
    }

    /** The details definition for a kind. @return array<string, mixed> */
    public function definition(string $kind): array
    {
        $definition = $this->schema()['definitions'][$kind] ?? null;
        if (! is_array($definition)) {
            throw new RuntimeException("no definition for lead kind {$kind}");
        }

        return $definition;
    }

    /** Top-level fields a kind makes required on top of the common ones. @return list<string> */
    public function extraRequired(string $kind): array
    {
        foreach ($this->schema()['allOf'] as $branch) {
            if (($branch['if']['properties']['kind']['const'] ?? null) === $kind) {
                return $branch['then']['required'] ?? [];
            }
        }
        throw new RuntimeException("no allOf branch for lead kind {$kind}");
    }

    /** @return array<string, list<mixed>> Laravel rules for a whole lead of this kind */
    public function rules(string $kind): array
    {
        $root = $this->schema();
        $required = [...$root['required'], ...$this->extraRequired($kind)];
        $rules = [];
        foreach ($root['properties'] as $field => $node) {
            if ($field === 'details') {
                $this->walk($this->definition($kind), 'details', true, $rules);

                continue;
            }
            $this->walk($node, $field, in_array($field, $required, true), $rules);
        }
        // The kind is fixed by the time these rules run.
        $rules['kind'] = ['required', 'string', Rule::in([$kind])];

        return $rules;
    }

    /** Readable names for error messages ("school name", not "details.school_name"). @return array<string, string> */
    public function attributes(string $kind): array
    {
        $names = [];
        foreach ($this->schema()['properties'] as $field => $node) {
            if ($field !== 'details') {
                $names[$field] = self::inSentence($node['title'] ?? $field);
            }
        }
        $this->titles($this->definition($kind), 'details', $names);

        return $names;
    }

    /** Messages that read as plain sentences: "Your name is required." @return array<string, string> */
    public function messages(): array
    {
        return [
            'required' => ':Attribute is required.',
            'required_if' => ':Attribute is required.',
        ];
    }

    /** "Your name" becomes "your name" mid-sentence; "WhatsApp" and "CCTV" keep their capitals. */
    private static function inSentence(string $title): string
    {
        return preg_match('/^[A-Z][a-z]/', $title) === 1 ? lcfirst($title) : $title;
    }

    /**
     * Only what the contract names, recursively: anything else the client
     * sent (a price, a total, a discount) is dropped here.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public function pick(string $kind, array $data): array
    {
        $out = [];
        foreach ($this->schema()['properties'] as $field => $node) {
            if (! array_key_exists($field, $data) || $data[$field] === null) {
                continue;
            }
            $out[$field] = $field === 'details'
                ? $this->pickValue($this->definition($kind), $data[$field])
                : $data[$field];
        }

        return $out;
    }

    /** Label of a details field, e.g. "Number of students". */
    public function fieldTitle(string $kind, string $field): string
    {
        return $this->definition($kind)['properties'][$field]['title'] ?? Str::headline($field);
    }

    /** Label of an enum value, e.g. "Lab packs (kits)" for wants=lab_pack. */
    public function valueLabel(string $kind, string $field, mixed $value): string
    {
        if (is_bool($value)) {
            return $value ? 'Yes' : 'No';
        }
        $labels = $this->definition($kind)['properties'][$field]['x-enumLabels'] ?? [];

        return (string) ($labels[$value] ?? $value);
    }

    /** @param array<string, list<mixed>> $rules */
    private function walk(array $node, string $path, bool $required, array &$rules): void
    {
        $type = $node['type'] ?? null;
        $rule = [$required ? 'required' : 'nullable'];

        switch ($type) {
            case 'string':
                $rule[] = 'string';
                if (isset($node['minLength'])) {
                    $rule[] = 'min:'.$node['minLength'];
                }
                if (isset($node['maxLength'])) {
                    $rule[] = 'max:'.$node['maxLength'];
                }
                if (isset($node['pattern'])) {
                    $rule[] = 'regex:/'.str_replace('/', '\/', $node['pattern']).'/';
                }
                if (($node['format'] ?? null) === 'email') {
                    $rule[] = 'email:rfc';
                } elseif (isset($node['format'])) {
                    throw new RuntimeException("unsupported format {$node['format']} at {$path}");
                }
                break;
            case 'integer':
                $rule[] = 'integer';
                if (isset($node['minimum'])) {
                    $rule[] = 'min:'.$node['minimum'];
                }
                if (isset($node['maximum'])) {
                    $rule[] = 'max:'.$node['maximum'];
                }
                break;
            case 'boolean':
                $rule[] = 'boolean';
                break;
            case 'array':
                $rule[] = 'array';
                if (isset($node['minItems'])) {
                    $rule[] = 'min:'.$node['minItems'];
                }
                if (isset($node['maxItems'])) {
                    $rule[] = 'max:'.$node['maxItems'];
                }
                $rules[$path] = $rule;
                $this->walk($node['items'], $path.'.*', true, $rules);

                return;
            case 'object':
                $rule[] = 'array';
                $rules[$path] = $rule;
                $conditional = $this->conditional($node, $path);
                foreach ($node['properties'] ?? [] as $field => $child) {
                    $childPath = $path.'.'.$field;
                    $this->walk($child, $childPath, in_array($field, $node['required'] ?? [], true), $rules);
                    if (isset($conditional[$field])) {
                        $rules[$childPath][0] = $conditional[$field];
                    }
                }

                return;
            default:
                throw new RuntimeException('unsupported type '.json_encode($type)." at {$path}");
        }

        if (isset($node['enum'])) {
            $rule[] = Rule::in($node['enum']);
        }
        $rules[$path] = $rule;
    }

    /** if/then inside an object, as required_if rules keyed by field. @return array<string, string> */
    private function conditional(array $node, string $path): array
    {
        if (! isset($node['if'])) {
            return [];
        }
        $props = $node['if']['properties'] ?? [];
        if (count($props) !== 1 || ! isset(array_values($props)[0]['enum'])) {
            throw new RuntimeException("unsupported if/then at {$path}");
        }
        $on = array_key_first($props);
        $values = implode(',', array_values($props)[0]['enum']);
        $out = [];
        foreach ($node['then']['required'] ?? [] as $field) {
            $out[$field] = "required_if:{$path}.{$on},{$values}";
        }

        return $out;
    }

    /** @param array<string, string> $names */
    private function titles(array $node, string $path, array &$names): void
    {
        if (isset($node['title'])) {
            $names[$path] = self::inSentence($node['title']);
        }
        if (($node['type'] ?? null) === 'array') {
            $this->titles($node['items'], $path.'.*', $names);
        }
        foreach ($node['properties'] ?? [] as $field => $child) {
            $this->titles($child, $path.'.'.$field, $names);
        }
    }

    private function pickValue(array $node, mixed $value): mixed
    {
        $type = $node['type'] ?? null;
        if ($type === 'object' && is_array($value)) {
            $out = [];
            foreach ($node['properties'] ?? [] as $field => $child) {
                if (array_key_exists($field, $value) && $value[$field] !== null) {
                    $out[$field] = $this->pickValue($child, $value[$field]);
                }
            }

            return $out;
        }
        if ($type === 'array' && is_array($value)) {
            return array_values(array_map(fn ($item) => $this->pickValue($node['items'], $item), $value));
        }
        if ($type === 'integer') {
            return (int) $value;
        }
        if ($type === 'boolean') {
            return filter_var($value, FILTER_VALIDATE_BOOL);
        }

        return $value;
    }
}
