<?php

declare(strict_types=1);

namespace App\Content;

use JsonSchema\Constraints\Constraint;
use JsonSchema\Validator;

/**
 * Decides whether a piece of content may be published.
 *
 * Three layers, the first two straight from the shared contract:
 *
 *  1. Shape: the JSON Schema generated from the site's TypeScript types.
 *  2. Claims: the forbidden patterns copied from the site's build gates
 *     (no unsourced figures, prices or brands on the CCTV page, third-party
 *     names in the lab, em dashes anywhere).
 *  3. Rules a schema cannot say: a list price above the selling price, a
 *     paper that says "Submitted", a practice that points at a product that
 *     exists. These mirror scripts/verify-*.mjs; the site build re-runs the
 *     full gates on whatever this API serves and falls back if they fail.
 *
 * Returns human-readable problems, empty when the content is fine.
 */
final class ContentValidator
{
    private const SLUG = '/^[a-z0-9]+(?:-[a-z0-9]+)*$/';

    /** @var array<string, mixed>|null */
    private ?array $rules = null;

    /** @var array<string, object> */
    private array $schemas = [];

    public function __construct(private readonly ContentRegistry $registry) {}

    /**
     * @param  array<string, mixed>  $data
     * @param  callable(string): list<string>  $keysIn  keys already used in a collection
     * @return list<string>
     */
    public function validate(string $collection, array $data, callable $keysIn): array
    {
        $problems = [
            ...$this->checkSchema($collection, $data),
            ...$this->checkClaims($collection, $data),
        ];

        // Only reason about specific fields once the shape is right.
        if ($problems === []) {
            $problems = $this->checkRules($collection, $data, $keysIn);
        }

        return $problems;
    }

    /** @return list<string> */
    public function checkSchema(string $collection, array $data): array
    {
        $value = json_decode(json_encode($data, JSON_THROW_ON_ERROR | JSON_PRESERVE_ZERO_FRACTION));
        // An empty PHP array encodes as [], which a schema expecting an object rejects.
        if ($data === []) {
            $value = new \stdClass;
        }

        $validator = new Validator;
        $validator->validate($value, $this->schema($collection), Constraint::CHECK_MODE_NORMAL);
        if ($validator->isValid()) {
            return [];
        }

        $problems = [];
        foreach ($validator->getErrors() as $error) {
            $where = $error['property'] !== '' ? $error['property'] : '(item)';
            $problems[] = "{$where}: {$error['message']}";
        }

        return array_values(array_unique($problems));
    }

    /** @return list<string> */
    public function checkClaims(string $collection, array $data): array
    {
        $rules = $this->rules();
        $patterns = [...$rules['global'], ...($rules['collections'][$collection] ?? [])];
        $problems = [];
        foreach (self::strings($data) as $text) {
            foreach ($patterns as $rule) {
                if (preg_match(self::pcre($rule['pattern'], $rule['flags']), $text) === 1) {
                    $problems[] = sprintf('"%s" contains %s', mb_substr($text, 0, 70), $rule['why']);
                }
            }
        }

        return $problems;
    }

    /**
     * @param  callable(string): list<string>  $keysIn
     * @return list<string>
     */
    private function checkRules(string $collection, array $data, callable $keysIn): array
    {
        return match ($collection) {
            'kits' => $this->kitRules($data),
            'lab' => $this->labRules($data),
            'practices' => $this->practiceRules($data, $keysIn),
            'security' => $this->securityRules($data),
            'home' => $this->homeRules($data),
            'products' => $this->productRules($data),
            'portfolio' => $this->portfolioRules($data),
            'portfolio-page' => $this->portfolioPageRules($data),
            'services' => $this->servicePageRules($data),
            'pages' => $this->companyPagesRules($data),
            'site' => $this->siteContactRules($data),
            default => [],
        };
    }

    /**
     * The home page document. Mirrors checkHomeDocument in the site's
     * scripts/verify-home.mjs; whether each link opens a real page needs the
     * site's route list, so the build checks that.
     *
     * @return list<string>
     */
    private function homeRules(array $doc): array
    {
        $problems = [];
        $path = static fn (string $href): string => rtrim(explode('#', $href)[0], '/') ?: '/';

        if ($path($doc['hero']['primary']['href']) === $path($doc['hero']['secondary']['href'])) {
            $problems[] = 'hero: both buttons open the same page';
        }

        $known = $this->rules()['tokens']['home'] ?? [];
        foreach (self::strings($doc) as $text) {
            preg_match_all('/\{([^{}]*)\}/', $text, $m);
            foreach ($m[1] as $name) {
                if (! in_array($name, $known, true)) {
                    $problems[] = "{{$name}} is not a known value; use one of {".implode('}, {', $known).'}';
                }
            }
        }

        $dupes = static function (string $label, array $values) use (&$problems): void {
            foreach (array_count_values(array_map('strval', $values)) as $value => $count) {
                if ($count > 1) {
                    $problems[] = "{$label}: \"{$value}\" appears twice";
                }
            }
        };
        $dupes('audiences', array_column($doc['audiences']['items'], 'id'));
        foreach ($doc['audiences']['items'] as $i => $lane) {
            $dupes("audiences.items[{$i}].links", array_column($lane['links'], 'href'));
        }
        $dupes('shop.offers', array_column($doc['shop']['offers'], 'href'));
        $dupes('proof.items', array_column($doc['proof']['items'], 'label'));
        $dupes('practices.items', array_column($doc['practices']['items'], 'href'));
        $dupes('faq.items', array_column($doc['faq']['items'], 'q'));
        $dupes('cta.readFirst', array_column($doc['cta']['readFirst'], 'href'));

        $band = $doc['security'];
        if (preg_match('/access control/i', implode(' ', [$band['kicker'], $band['title'], $band['summary'], $band['buttonLabel']])) !== 1) {
            $problems[] = 'security: the band must say "access control"';
        }

        return array_values(array_unique($problems));
    }

    /**
     * A portfolio project. Mirrors checkPortfolio in the site's
     * scripts/verify-portfolio.mjs; whether each picture is really a file in
     * the site's public/ folder needs the site, so the build checks that.
     *
     * @return list<string>
     */
    private function portfolioRules(array $item): array
    {
        $problems = [];
        $tags = array_map('mb_strtolower', $item['tags']);
        if (count($tags) !== count(array_unique($tags))) {
            $problems[] = 'tags: a tag is listed twice';
        }
        $files = array_column($item['artifacts'] ?? [], 'src');
        if (count($files) !== count(array_unique($files))) {
            $problems[] = 'artifacts: a build file is listed twice';
        }
        if ($files !== [] && ! isset($item['artifactsHeading'])) {
            $problems[] = 'artifactsHeading: build files need a heading';
        }
        if ($files === [] && (isset($item['artifactsHeading']) || isset($item['artifactsNote']))) {
            $problems[] = 'artifactsHeading: a build files heading or note with no build files';
        }

        return $problems;
    }

    /**
     * The /portfolio index document. Mirrors checkPortfolioPage in the site's
     * scripts/verify-portfolio.mjs; whether each link opens a real page needs
     * the site's route list, so the build checks that.
     *
     * @return list<string>
     */
    private function portfolioPageRules(array $doc): array
    {
        $problems = [];
        $path = static fn (string $href): string => rtrim(explode('#', $href)[0], '/') ?: '/';
        foreach (['hero', 'cta'] as $section) {
            if ($path($doc[$section]['primary']['href']) === $path($doc[$section]['secondary']['href'])) {
                $problems[] = "{$section}: both buttons open the same page";
            }
        }

        $known = $this->rules()['tokens']['portfolio-page'] ?? [];
        foreach (self::strings($doc) as $text) {
            preg_match_all('/\{([^{}]*)\}/', $text, $m);
            foreach ($m[1] as $name) {
                if (! in_array($name, $known, true)) {
                    $problems[] = "{{$name}} is not a known value; use one of {".implode('}, {', $known).'}';
                }
            }
        }

        return array_values(array_unique($problems));
    }

    /**
     * One of the six older service pages. Mirrors checkServicePages in the
     * site's scripts/verify-pages.mjs; whether a linked page exists needs the
     * site's route list, so the build checks that.
     *
     * @return list<string>
     */
    private function servicePageRules(array $page): array
    {
        $problems = [];
        foreach (array_count_values($page['offers']) as $offer => $count) {
            if ($count > 1) {
                $problems[] = "offers: \"{$offer}\" appears twice";
            }
        }
        foreach ($page['notes'] ?? [] as $i => $note) {
            preg_match_all('/\[([^\]]+)\]\(([^)\s]*)\)/', $note['body'], $m, PREG_SET_ORDER);
            foreach ($m as [, $label, $href]) {
                if (! str_starts_with($href, '/')) {
                    $problems[] = "notes[{$i}]: [{$label}]({$href}) must link to a page on this site, e.g. (/contact)";
                }
            }
        }

        return $problems;
    }

    /**
     * The /about and /contact document. Mirrors checkCompanyPages in the
     * site's scripts/verify-pages.mjs.
     *
     * @return list<string>
     */
    private function companyPagesRules(array $doc): array
    {
        $problems = [];
        $known = $this->rules()['tokens']['pages'] ?? [];
        $linkTokens = ['mailto', 'tel', 'whatsapp', 'instagram', 'facebook'];

        $walk = function (mixed $value, string $path) use (&$walk, &$problems, $known, $linkTokens): void {
            if (is_array($value)) {
                foreach ($value as $key => $inner) {
                    $walk($inner, $path === '' ? (string) $key : "{$path}.{$key}");
                }

                return;
            }
            if (! is_string($value)) {
                return;
            }
            $isHref = str_ends_with($path, '.href');
            preg_match_all('/\{([^{}]*)\}/', $value, $m);
            foreach ($m[1] as $name) {
                if (! in_array($name, $known, true)) {
                    $problems[] = "{$path}: {{$name}} is not a known value; use one of {".implode('}, {', $known).'}';
                } elseif (in_array($name, $linkTokens, true) && ! $isHref) {
                    $problems[] = "{$path}: {{$name}} is a link; put it in a link field";
                }
            }
        };
        $walk($doc, '');

        $dupes = static function (string $label, array $values) use (&$problems): void {
            foreach (array_count_values(array_map('strval', $values)) as $value => $count) {
                if ($count > 1) {
                    $problems[] = "{$label}: \"{$value}\" appears twice";
                }
            }
        };
        foreach (['about', 'contact'] as $key) {
            $page = $doc[$key];
            $dupes("{$key}.highlights", array_column($page['highlights'], 'label'));
            $dupes("{$key}.sections", array_column($page['sections'], 'title'));
            $dupes("{$key}.resources", array_column($page['resources'], 'label'));
            if ($page['cta']['href'] === $page['secondaryCta']['href']) {
                $problems[] = "{$key}: both buttons open the same link";
            }
        }
        $dupes('about.story.statements', array_column($doc['about']['story']['statements'], 'heading'));
        $dupes('about.story.signals', array_column($doc['about']['story']['signals'], 'title'));
        $dupes('contact.channels', array_column($doc['contact']['channels'], 'kind'));
        $dupes('contact.channels', array_column($doc['contact']['channels'], 'title'));
        $dupes('contact.form.options', array_column($doc['contact']['form']['options'], 'value'));
        $dupes('contact.form.options', array_column($doc['contact']['form']['options'], 'label'));

        return array_values(array_unique($problems));
    }

    /**
     * The contact details the site applies at build. Mirrors
     * checkSiteContact in the site's scripts/verify-pages.mjs.
     *
     * @return list<string>
     */
    private function siteContactRules(array $doc): array
    {
        $digits = static fn (string $s): string => (string) preg_replace('/\D/', '', $s);
        if ($digits($doc['phoneDisplay']) !== $digits($doc['phoneE164'])) {
            return ["phoneDisplay: \"{$doc['phoneDisplay']}\" is not the same number as phoneE164 \"{$doc['phoneE164']}\""];
        }
        if (str_starts_with($doc['phoneDisplay'], '+') !== str_starts_with($doc['phoneE164'], '+')) {
            return ['phoneDisplay: show the number with its country code, as dialled'];
        }

        return [];
    }

    /** @return list<string> */
    private function kitRules(array $kit): array
    {
        $problems = [];
        if ($kit['listPrice'] <= $kit['price']) {
            $problems[] = "listPrice {$kit['listPrice']} must be above price {$kit['price']}";
        }
        $labels = array_column($kit['variants'], 'label');
        if (count($labels) !== count(array_unique($labels))) {
            $problems[] = 'variants: two variants share a label';
        }

        return $problems;
    }

    /** @return list<string> */
    private function labRules(array $item): array
    {
        $problems = [];
        if ($item['kind'] === 'paper') {
            if (preg_match('/^Submitted\b/', $item['status']) !== 1) {
                $problems[] = 'status: a paper\'s status must start with "Submitted"';
            }
            if (($item['authors'] ?? []) === []) {
                $problems[] = 'authors: a paper needs its authors';
            }
        } elseif (array_key_exists('authors', $item)) {
            $problems[] = 'authors: only papers carry authors';
        }
        if (preg_match('/\bpublished\b/i', $item['status']) === 1) {
            $problems[] = 'status: do not claim publication';
        }

        return $problems;
    }

    /**
     * @param  callable(string): list<string>  $keysIn
     * @return list<string>
     */
    private function practiceRules(array $practice, callable $keysIn): array
    {
        $problems = [];
        $products = $keysIn('products');
        $groups = [];
        $work = 0;
        foreach ($practice['groups'] as $group) {
            if (in_array($group['slug'], $groups, true)) {
                $problems[] = "groups: \"{$group['slug']}\" is used twice";
            }
            $groups[] = $group['slug'];
            $seen = [];
            foreach ($group['work'] as $ref) {
                $work++;
                $id = $ref['kind'].':'.$ref['slug'];
                if (in_array($id, $seen, true)) {
                    $problems[] = "groups.{$group['slug']}: {$id} is listed twice";
                }
                $seen[] = $id;
                if ($ref['kind'] === 'product' && ! in_array($ref['slug'], $products, true)) {
                    $problems[] = "groups.{$group['slug']}: product \"{$ref['slug']}\" does not exist";
                }
            }
        }
        if ($work < 3) {
            $problems[] = "groups: only {$work} pieces of work; needs 3";
        }

        return $problems;
    }

    /** @return list<string> */
    private function securityRules(array $doc): array
    {
        $problems = [];
        $ids = array_column($doc['SECURITY_TRACKS'], 'id');
        foreach (['training', 'purchase', 'installation'] as $id) {
            if (! in_array($id, $ids, true)) {
                $problems[] = "SECURITY_TRACKS: missing the \"{$id}\" track";
            }
        }
        if (count($ids) !== count(array_unique($ids))) {
            $problems[] = 'SECURITY_TRACKS: a track appears twice';
        }
        $steps = strtolower(implode(' ', array_column($doc['INSTALL_STEPS'], 'title')));
        if (! str_contains($steps, 'survey')) {
            $problems[] = 'INSTALL_STEPS: no site survey step';
        }
        if (preg_match('/hand ?over/', $steps) !== 1) {
            $problems[] = 'INSTALL_STEPS: no handover step';
        }
        foreach ($doc['RELATED'] as $link) {
            if (! str_starts_with($link['href'], '/')) {
                $problems[] = "RELATED: {$link['href']} is not an internal link";
            }
        }

        return $problems;
    }

    /** @return list<string> */
    private function productRules(array $product): array
    {
        $url = $product['url'] ?? null;
        if ($url !== null && preg_match('/(example\.|localhost|127\.0\.0\.1|TODO|your-)/i', $url) === 1) {
            return ["url: \"{$url}\" is a placeholder"];
        }

        return [];
    }

    /** The item's own key, read from its data, or null for a document. */
    public function keyOf(string $collection, array $data): ?string
    {
        $field = $this->registry->keyField($collection);
        if ($field === null) {
            return null;
        }
        $key = $data[$field] ?? null;

        return is_string($key) && preg_match(self::SLUG, $key) === 1 ? $key : null;
    }

    private function schema(string $collection): object
    {
        return $this->schemas[$collection] ??= json_decode(
            (string) file_get_contents($this->registry->schemaPath($collection)),
            false,
            512,
            JSON_THROW_ON_ERROR,
        );
    }

    /** @return array<string, mixed> */
    private function rules(): array
    {
        return $this->rules ??= json_decode(
            (string) file_get_contents($this->registry->rulesPath()),
            true,
            512,
            JSON_THROW_ON_ERROR,
        );
    }

    /** A JavaScript RegExp source and flags as a PCRE pattern. */
    public static function pcre(string $source, string $flags): string
    {
        $modifiers = 'u';
        foreach (['i', 'm', 's'] as $flag) {
            if (str_contains($flags, $flag)) {
                $modifiers .= $flag;
            }
        }

        return '#'.str_replace('#', '\#', $source).'#'.$modifiers;
    }

    /** @return list<string> every string anywhere inside a value */
    public static function strings(mixed $value): array
    {
        if (is_string($value)) {
            return [$value];
        }
        if (! is_array($value)) {
            return [];
        }
        $out = [];
        foreach ($value as $inner) {
            array_push($out, ...self::strings($inner));
        }

        return $out;
    }
}
