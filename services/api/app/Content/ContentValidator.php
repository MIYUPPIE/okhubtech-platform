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
            'nfc' => $this->nfcRules($data),
            'bootcamp' => $this->bootcampRules($data),
            'schools' => $this->schoolsRules($data, $keysIn),
            'studio' => $this->studioRules($data),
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

    /**
     * {tokens} a document may use, from rules.json "tokens" (generated from
     * the site's *_TOKENS lists). A document with none refuses any braces.
     *
     * @return list<string>
     */
    private function tokenProblems(string $collection, array $doc): array
    {
        $known = $this->rules()['tokens'][$collection] ?? [];
        $problems = [];
        foreach (self::strings($doc) as $text) {
            preg_match_all('/\{([^{}]*)\}/', $text, $m);
            foreach ($m[1] as $name) {
                if (! in_array($name, $known, true)) {
                    $problems[] = $known === []
                        ? "{{$name}} is not a known value; this page takes none"
                        : "{{$name}} is not a known value; use one of {".implode('}, {', $known).'}';
                }
            }
        }

        return $problems;
    }

    /**
     * @param  list<mixed>  $got
     * @param  list<string>  $want
     * @return list<string>
     */
    private static function exactlyOnce(string $label, array $got, array $want): array
    {
        $problems = [];
        foreach ($want as $id) {
            $n = count(array_keys($got, $id, true));
            if ($n !== 1) {
                $problems[] = "{$label}: \"{$id}\" appears {$n} times; it must appear once";
            }
        }

        return $problems;
    }

    /** @return list<string> */
    private static function dupes(string $label, array $values): array
    {
        $problems = [];
        foreach (array_count_values(array_map('strval', $values)) as $value => $count) {
            if ($count > 1) {
                $problems[] = "{$label}: \"{$value}\" appears twice";
            }
        }

        return $problems;
    }

    /**
     * The /nfc document. Mirrors pricingProblems() in the site's lib/nfc.ts
     * (which the page runs again on what this API sends) and checkNfcDocument
     * in scripts/verify-programmes.mjs. The schema already makes every price a
     * whole naira and every form, chip and extra priced; this adds what a
     * schema cannot say. Breaks that start at 1 and never rise, with a setup
     * fee that only drops away, mean the cost per card never rises with the
     * quantity, which is what the gate checks by pricing real orders.
     *
     * @return list<string>
     */
    private function nfcRules(array $doc): array
    {
        $forms = ['pvc-card', 'wood-card', 'metal-card', 'keyfob', 'sticker', 'wristband'];
        $problems = [
            ...$this->tokenProblems('nfc', $doc),
            ...self::exactlyOnce('forms', array_column($doc['forms'], 'id'), $forms),
            ...self::exactlyOnce('chips', array_column($doc['chips'], 'id'), ['ntag213', 'ntag215', 'ntag216']),
            ...self::exactlyOnce('extras', array_column($doc['extras'], 'id'), ['serial', 'hole', 'magstripe']),
        ];
        foreach ($forms as $form) {
            $breaks = $doc['pricing']['breaks'][$form];
            if (($breaks[0]['minQty'] ?? null) !== 1) {
                $problems[] = "pricing.breaks.{$form}: the first break must start at 1 unit";
            }
            for ($i = 1; $i < count($breaks); $i++) {
                if ($breaks[$i]['minQty'] <= $breaks[$i - 1]['minQty']) {
                    $problems[] = "pricing.breaks.{$form}[{$i}]: minQty is not above the break before it";
                }
                if ($breaks[$i]['unit'] > $breaks[$i - 1]['unit']) {
                    $problems[] = "pricing.breaks.{$form}[{$i}]: costs more per card than the break before it";
                }
            }
        }

        return $problems;
    }

    /** @return list<string> */
    private function bootcampRules(array $doc): array
    {
        return [
            ...$this->tokenProblems('bootcamp', $doc),
            ...self::dupes('builds.loop', array_column($doc['builds']['loop'], 'label')),
            ...self::cohortProblems($doc),
        ];
    }

    /** The sections /bootcamp renders; hero.onThisPage may only link these (BOOTCAMP_SECTIONS on the site). */
    private const BOOTCAMP_SECTIONS = ['how-it-works', 'curriculum', 'timetable', 'laptop', 'teach-to-learn', 'challenges', 'fees', 'store', 'current-cohort'];

    /**
     * Whether the cohort's plan adds up. Mirrors cohortProblems() in the
     * site's lib/bootcamp-page.ts, message for message, so the admin refuses
     * what the build would refuse.
     *
     * @return list<string>
     */
    private static function cohortProblems(array $doc): array
    {
        $problems = [];
        $c = $doc['cohort'];
        $seq = static fn (int $n): string => implode(',', range(1, max(1, $n)));

        if (! ($c['ageMin'] < $c['ageMax'])) {
            $problems[] = "cohort: ages {$c['ageMin']} to {$c['ageMax']} is not a range";
        }
        if ($c['practicalPercent'] + $c['theoryPercent'] !== 100) {
            $problems[] = "cohort: practical {$c['practicalPercent']}% and theory {$c['theoryPercent']}% must add up to 100%";
        }

        $months = array_column($doc['curriculum']['months'], 'month');
        if (implode(',', $months) !== $seq($c['months'])) {
            $problems[] = 'curriculum: months are '.implode(', ', $months)."; expected 1 to {$c['months']}";
        }
        $weeks = [];
        foreach ($doc['curriculum']['months'] as $month) {
            foreach ($month['weeks'] as $week) {
                $weeks[] = $week['week'];
            }
        }
        if (implode(',', $weeks) !== $seq($c['weeks'])) {
            $problems[] = 'curriculum: weeks are '.implode(', ', $weeks)."; expected 1 to {$c['weeks']} in order";
        }
        foreach (array_count_values(array_column($doc['curriculum']['months'], 'id')) as $id => $n) {
            if ($n > 1) {
                $problems[] = "curriculum: month id \"{$id}\" is used twice";
            }
        }

        $marks = array_sum(array_column($doc['teach']['assessment'], 'weight'));
        if ($marks !== 100) {
            $problems[] = "teach.assessment: weights add up to {$marks}%, not 100%";
        }

        foreach (array_count_values(array_column($doc['timetable']['tables'], 'id')) as $id => $n) {
            if ($n > 1) {
                $problems[] = "timetable: id \"{$id}\" is used twice";
            }
        }
        foreach ($doc['timetable']['tables'] as $table) {
            $teaching = 0;
            $theory = 0;
            $prevEnd = null;
            foreach ($table['slots'] as $slot) {
                [$from, $to] = array_map(self::clockMinutes(...), explode(' to ', $slot['time']) + [1 => '']);
                if (! ($from < $to)) {
                    $problems[] = "timetable {$table['id']}: \"{$slot['time']}\" does not run forwards";

                    continue;
                }
                if ($prevEnd !== null && $from !== $prevEnd) {
                    $problems[] = "timetable {$table['id']}: a gap or overlap before \"{$slot['time']}\"";
                }
                $prevEnd = $to;
                if ($slot['kind'] !== 'break') {
                    $teaching += $to - $from;
                }
                if ($slot['kind'] === 'theory') {
                    $theory += $to - $from;
                }
            }
            $share = $teaching === 0 ? 0.0 : 100 * $theory / $teaching;
            if (abs($share - $c['theoryPercent']) > 5) {
                $problems[] = "timetable {$table['id']}: theory is ".number_format($share, 1, '.', '')."% of teaching time; the page promises about {$c['theoryPercent']}%";
            }
        }

        $included = array_map('mb_strtolower', $doc['fees']['includes']);
        foreach ($doc['fees']['excludes'] as $x) {
            if (in_array(mb_strtolower($x), $included, true)) {
                $problems[] = "fees: \"{$x}\" is both included and not included";
            }
        }
        $mentionsLaptop = static fn (array $lines): bool => array_filter($lines, static fn (string $l): bool => stripos($l, 'laptop') !== false) !== [];
        if (! $mentionsLaptop($doc['fees']['excludes'])) {
            $problems[] = 'fees.excludes: the personal laptop must be listed as not included';
        }
        if (! $mentionsLaptop($doc['fees']['admission'])) {
            $problems[] = 'fees.admission: the laptop requirement is missing';
        }

        foreach (array_count_values(array_column($doc['store']['packages'], 'id')) as $id => $n) {
            if ($n > 1) {
                $problems[] = "store: package id \"{$id}\" is used twice";
            }
        }
        foreach ($doc['store']['packages'] as $p) {
            if (! ($p['priceMin'] < $p['priceMax'])) {
                $problems[] = "store: {$p['name']} guide price ".self::naira($p['priceMin']).' to '.self::naira($p['priceMax']).' runs backwards';
            }
        }

        foreach ($doc['hero']['onThisPage'] as $i => $link) {
            $href = $link['href'];
            if (! str_starts_with($href, '#') || ! in_array(substr($href, 1), self::BOOTCAMP_SECTIONS, true)) {
                $problems[] = "hero.onThisPage[{$i}]: {$href} is not a section of /bootcamp; use one of #".implode(', #', self::BOOTCAMP_SECTIONS);
            }
        }

        return $problems;
    }

    /** "1:15" in a morning-to-afternoon timetable, as minutes after midnight; NAN when it is not a time. */
    private static function clockMinutes(string $clock): float|int
    {
        if (preg_match('/^(\d{1,2}):(\d{2})$/', trim($clock), $m) !== 1) {
            return NAN;
        }
        $h = (int) $m[1];
        if ($h < 7) {
            $h += 12; // 1:00 to 6:59 are afternoon
        }

        return $h * 60 + (int) $m[2];
    }

    private static function naira(int $amount): string
    {
        return '₦'.number_format($amount);
    }

    /**
     * The /schools document. Mirrors checkSchoolsDocument in the site's
     * scripts/verify-programmes.mjs. Anchors must name a section the page renders;
     * pathway kits must be kits in the catalogue.
     *
     * @param  callable(string): list<string>  $keysIn
     * @return list<string>
     */
    private function schoolsRules(array $doc, callable $keysIn): array
    {
        $sections = ['three-parts', 'student-lab', 'staff-training', 'the-book', 'lab-packs', 'who-does-what', 'footage'];
        $anchors = array_map(static fn (string $s): string => "#{$s}", $sections);
        $problems = $this->tokenProblems('schools', $doc);

        $links = [];
        foreach ($doc['hero']['onThisPage'] as $i => $link) {
            $links["hero.onThisPage[{$i}]"] = $link['href'];
        }
        foreach ($doc['parts']['items'] as $i => $part) {
            if (isset($part['href'])) {
                $links["parts.items[{$i}]"] = $part['href'];
            }
        }
        foreach ($links as $where => $href) {
            if (! in_array($href, $anchors, true)) {
                $problems[] = "{$where}: {$href} is not a section of /schools; use one of ".implode(', ', $anchors);
            }
        }
        array_push($problems, ...self::dupes('hero.onThisPage', array_column($doc['hero']['onThisPage'], 'href')));

        $kits = $keysIn('kits');
        foreach ($doc['studentLab']['pathway'] as $i => $stage) {
            foreach ($stage['kits'] as $slug) {
                if (! in_array($slug, $kits, true)) {
                    $problems[] = "studentLab.pathway[{$i}]: kit \"{$slug}\" is not in the catalogue";
                }
            }
        }
        array_push(
            $problems,
            ...self::exactlyOnce('staff.options', array_column($doc['staff']['options'], 'key'), ['intensive', 'academy']),
            ...self::dupes('staff.tracks', array_column($doc['staff']['tracks'], 'track')),
        );

        return $problems;
    }

    /** @return list<string> */
    private function studioRules(array $doc): array
    {
        $cctv = false;
        foreach ($doc['services']['catalogue'] as $service) {
            $path = rtrim(explode('#', $service['href'])[0], '/');
            if ($path === '/services/cctv-surveillance' && preg_match('/access control/i', $service['title']) === 1) {
                $cctv = true;
            }
        }

        return [
            ...($cctv ? [] : ['services.catalogue: keep "CCTV & Access Control" linking to /services/cctv-surveillance']),
            ...$this->tokenProblems('studio', $doc),
            ...self::exactlyOnce('levels.items', array_column($doc['levels']['items'], 'id'), ['primary', 'secondary', 'bootcamp', 'training']),
            ...self::dupes('hero.stats', array_column($doc['hero']['stats'], 'count')),
            ...self::dupes('numbers.items', array_column($doc['numbers']['items'], 'count')),
            ...self::dupes('services.catalogue', array_column($doc['services']['catalogue'], 'href')),
        ];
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
