<?php

namespace Tests\Feature\Content;

use App\Content\ContentNormalizer;
use App\Content\ContentRepository;
use App\Content\ContentValidator;
use App\Content\InvalidContent;
use App\Models\ContentEntry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * The admin can only save what the site's own build gates would accept.
 * Each case here is a claim or shape the gates in scripts/verify-*.mjs reject.
 */
final class ContentRulesTest extends TestCase
{
    use RefreshDatabase;

    private ContentRepository $content;

    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('okhub:content-import')->assertSuccessful();
        $this->content = app(ContentRepository::class);
    }

    private function entry(string $collection, ?string $key = null): ContentEntry
    {
        $q = ContentEntry::query()->inCollection($collection);

        return ($key ? $q->where('key', $key) : $q->orderBy('position'))->firstOrFail();
    }

    /** @return list<string> */
    private function problemsAfter(string $collection, callable $change, ?string $key = null): array
    {
        $entry = $this->entry($collection, $key);
        $data = $entry->data;
        $change($data);
        try {
            $this->content->save($collection, $data, $entry);
        } catch (InvalidContent $e) {
            $this->assertSame($data === $entry->fresh()->data, false, 'a refused save must not be written');

            return $e->problems;
        }

        return [];
    }

    private function assertRefused(string $collection, callable $change, string $needle, ?string $key = null): void
    {
        $problems = $this->problemsAfter($collection, $change, $key);
        $this->assertNotEmpty($problems, "expected {$collection} to refuse the change");
        $this->assertStringContainsString($needle, implode(' | ', $problems));
    }

    public function test_every_rule_pattern_compiles_as_pcre(): void
    {
        $rules = json_decode((string) file_get_contents(resource_path('contracts/content/rules.json')), true);
        foreach ([...$rules['global'], ...array_merge(...array_values($rules['collections']))] as $rule) {
            $this->assertNotFalse(@preg_match(ContentValidator::pcre($rule['pattern'], $rule['flags']), ''), $rule['pattern']);
        }
    }

    public function test_schema_rejects_missing_fields_wrong_types_and_unknown_fields(): void
    {
        $this->assertRefused('products', function (&$d) { unset($d['tagline']); }, 'tagline');
        $this->assertRefused('kits', function (&$d) { $d['price'] = 'cheap'; }, 'price');
        $this->assertRefused('lab', function (&$d) { $d['secret'] = 'x'; }, 'secret');
    }

    public function test_schema_enforces_minimum_counts_and_lengths(): void
    {
        $this->assertRefused('products', function (&$d) { $d['highlights'] = ['one']; }, 'highlights');
        $this->assertRefused('practices', function (&$d) { $d['description'] = 'Too short.'; }, 'description');
        $this->assertRefused('security', function (&$d) { $d['QUOTE_CHECKLIST'] = ['a', 'b']; }, 'QUOTE_CHECKLIST');
    }

    public function test_slug_format(): void
    {
        $entry = $this->entry('products');
        $data = $entry->data;
        $data['slug'] = 'Has Spaces';
        $this->expectException(InvalidContent::class);
        $this->content->save('products', $data);
    }

    public function test_em_dash_is_refused_everywhere(): void
    {
        $this->assertRefused('products', function (&$d) { $d['tagline'] = "Fast \u{2014} and cheap"; }, 'em dash');
    }

    public function test_practices_refuse_unsourced_figures(): void
    {
        $this->assertRefused('practices', function (&$d) { $d['intro'] = 'We have shipped 500+ systems.'; }, 'N+');
        $this->assertRefused('practices', function (&$d) { $d['intro'] = 'Accuracy of 99% on every job.'; }, 'percentage');
        $this->assertRefused('practices', function (&$d) { $d['headline'] = 'World-class AI'; }, 'claim');
    }

    public function test_practices_refuse_work_that_does_not_exist(): void
    {
        $this->assertRefused('practices', function (&$d) { $d['groups'][0]['work'][] = ['kind' => 'product', 'slug' => 'no-such-product']; }, 'does not exist');
    }

    public function test_home_page_refuses_unsourced_figures_typed_prices_and_unknown_tokens(): void
    {
        $this->assertRefused('home', function (&$d) { $d['hero']['summary'] .= ' 500+ learners so far.'; }, 'N+');
        $this->assertRefused('home', function (&$d) { $d['faq']['items'][0]['a'] = 'We have won awards.'; }, 'impact claim');
        $this->assertRefused('home', function (&$d) { $d['shop']['offers'][0]['price'] = 'From ₦38,000'; }, 'typed naira price');
        $this->assertRefused('home', function (&$d) { $d['shop']['offers'][0]['price'] = 'From {kitPrice}'; }, '{kitPrice} is not a known value');
        $this->assertRefused('home', function (&$d) { $d['hero']['primary']['href'] = 'https://example.com'; }, 'primary');
        $this->assertRefused('home', function (&$d) { $d['hero']['secondary']['href'] = $d['hero']['primary']['href'].'/'; }, 'same page');
        $this->assertRefused('home', function (&$d) { $d['hero']['headline'] = 'Hi'; }, 'headline');
    }

    public function test_home_page_keeps_its_structure(): void
    {
        $this->assertRefused('home', function (&$d) { $d['audiences']['items'][1]['id'] = 'business'; }, 'audiences');
        $this->assertRefused('home', function (&$d) { $d['audiences']['items'][] = $d['audiences']['items'][0]; }, 'audiences');
        $this->assertRefused('home', function (&$d) { $d['proof']['items'][0]['count'] = 'awards'; }, 'count');
        $this->assertRefused('home', function (&$d) { $d['faq']['items'][] = $d['faq']['items'][0]; }, 'faq.items');
        $this->assertRefused('home', function (&$d) {
            $d['security'] = array_merge($d['security'], ['kicker' => 'Security', 'title' => 'Cameras that record.', 'summary' => 'Training and installation for homes.', 'buttonLabel' => 'See more']);
        }, 'access control');
        $this->assertRefused('home', function (&$d) { $d['seo']['description'] = str_repeat('Long description. ', 12); }, 'description');
    }

    public function test_home_page_takes_known_tokens_and_an_optional_eyebrow(): void
    {
        $home = $this->entry('home');
        $this->assertArrayNotHasKey('eyebrow', $home->data['hero'], 'the seed has no line above the headline');

        $data = $home->data;
        $data['hero']['eyebrow'] = 'Mokola, Ibadan';
        $data['shop']['offers'][0]['price'] = 'Kits from {kitFrom}';
        $data['faq']['items'][0]['a'] = 'Call {phone} or email {email}.';
        $this->content->save('home', $data, $home);
        $this->assertSame('Mokola, Ibadan', $home->fresh()->data['hero']['eyebrow']);
        $this->assertSame('Kits from {kitFrom}', $home->fresh()->data['shop']['offers'][0]['price']);
    }

    public function test_nfc_prices_must_be_able_to_price_an_order(): void
    {
        $this->assertRefused('nfc', function (&$d) { $d['pricing']['breaks']['keyfob'][1]['unit'] = 9000; }, 'costs more per card');
        $this->assertRefused('nfc', function (&$d) { $d['pricing']['breaks']['keyfob'][0]['minQty'] = 5; }, 'start at 1 unit');
        $this->assertRefused('nfc', function (&$d) { $d['pricing']['breaks']['sticker'][2]['minQty'] = 10; }, 'not above the break before');
        $this->assertRefused('nfc', function (&$d) { $d['pricing']['setupFee'] = 3000.5; }, 'setupFee');
        $this->assertRefused('nfc', function (&$d) { $d['pricing']['doubleSided'] = -1; }, 'doubleSided');
        $this->assertRefused('nfc', function (&$d) { $d['pricing']['breaks']['wristband'] = []; }, 'wristband');
        $this->assertRefused('nfc', function (&$d) { unset($d['pricing']['chip']['ntag216']); }, 'ntag216');
        $this->assertRefused('nfc', function (&$d) { $d['pricing']['delivery'] = ['pickup' => 0]; }, 'delivery');
    }

    public function test_nfc_keeps_each_card_chip_and_extra_once(): void
    {
        $this->assertRefused('nfc', function (&$d) { $d['forms'][1]['id'] = 'pvc-card'; }, 'wood-card');
        $this->assertRefused('nfc', function (&$d) { $d['forms'][] = $d['forms'][0]; }, 'forms');
        $this->assertRefused('nfc', function (&$d) { $d['chips'][0]['id'] = 'ntag424'; }, 'chips');
        $this->assertRefused('nfc', function (&$d) { $d['extras'][2]['id'] = 'serial'; }, 'magstripe');
        $this->assertRefused('nfc', function (&$d) { $d['forms'][0]['minQty'] = 0; }, 'minQty');
    }

    public function test_nfc_copy_refuses_typed_prices_figures_and_tokens(): void
    {
        $this->assertRefused('nfc', function (&$d) { $d['hero']['intro'] = 'Cards from ₦3,800 each, delivered fast.'; }, 'typed naira price');
        $this->assertRefused('nfc', function (&$d) { $d['forms'][0]['blurb'] = 'Loved by 500+ businesses.'; }, 'N+');
        $this->assertRefused('nfc', function (&$d) { $d['hero']['title'] = 'Cards from {nfcFrom}'; }, 'this page takes none');
    }

    public function test_an_nfc_price_change_that_keeps_the_rules_is_saved(): void
    {
        $entry = $this->entry('nfc');
        $data = $entry->data;
        $data['pricing']['breaks']['metal-card'][] = ['minQty' => 500, 'unit' => 5500];
        $data['forms'] = array_reverse($data['forms']);
        $this->content->save('nfc', $data, $entry);
        $this->assertSame(5500, $entry->fresh()->data['pricing']['breaks']['metal-card'][4]['unit']);
        $this->assertSame('wristband', $entry->fresh()->data['forms'][0]['id']);
    }

    public function test_bootcamp_page_refuses_unsourced_figures_prices_and_unknown_tokens(): void
    {
        $this->assertRefused('bootcamp', function (&$d) { $d['hero']['intro'] = '500+ students trained so far.'; }, 'N+');
        $this->assertRefused('bootcamp', function (&$d) { $d['follow']['title'] = 'Our learners trained here won awards.'; }, 'impact claim');
        $this->assertRefused('bootcamp', function (&$d) { $d['cta']['title'] = 'Join for N25,000.'; }, 'typed naira price');
        $this->assertRefused('bootcamp', function (&$d) { $d['hero']['intro'] = '{buildTotal} builds.'; }, '{buildTotal} is not a known value');
        $this->assertRefused('bootcamp', function (&$d) { $d['builds']['loop'][1]['label'] = $d['builds']['loop'][0]['label']; }, 'builds.loop');

        $entry = $this->entry('bootcamp');
        $data = $entry->data;
        $data['cohort']['name'] = '4IR Bootcamp, cohort 3';
        $data['hero']['intro'] = '{BuildCount} builds in {cohortName}, {intake}, for {tuition}.';
        $this->content->save('bootcamp', $data, $entry);
        $this->assertSame('4IR Bootcamp, cohort 3', $entry->fresh()->data['cohort']['name']);
    }

    /** The same plan checks as cohortProblems() on the site: the admin cannot publish a cohort that contradicts itself. */
    public function test_bootcamp_cohort_plan_must_add_up(): void
    {
        $cases = [
            'cohort: practical 90% and theory 15% must add up to 100%' => function (&$d) { $d['cohort']['theoryPercent'] = 15; },
            'cohort: ages 17 to 16 is not a range' => function (&$d) { $d['cohort']['ageMin'] = 17; },
            'expected 1 to 16 in order' => function (&$d) { array_pop($d['curriculum']['months'][1]['weeks']); },
            'expected 1 to 18 in order' => function (&$d) { $d['cohort']['weeks'] = 18; },
            'curriculum: months are 4, 3, 2, 1' => function (&$d) { $d['curriculum']['months'] = array_reverse($d['curriculum']['months']); },
            'month id "month-1" is used twice' => function (&$d) { $d['curriculum']['months'][1]['id'] = 'month-1'; },
            'weights add up to 105%, not 100%' => function (&$d) { $d['teach']['assessment'][0]['weight'] = 40; },
            '"10:30 to 9:20" does not run forwards' => function (&$d) { $d['timetable']['tables'][0]['slots'][1]['time'] = '10:30 to 9:20'; },
            'a gap or overlap before "10:40 to 11:00"' => function (&$d) { $d['timetable']['tables'][0]['slots'][2]['time'] = '10:40 to 11:00'; },
            'timetable holidays: theory is' => function (&$d) { $d['timetable']['tables'][1]['slots'][1]['kind'] = 'theory'; },
            '"Instructor guidance" is both included and not included' => function (&$d) { $d['fees']['excludes'][] = 'Instructor guidance'; },
            'the personal laptop must be listed as not included' => function (&$d) { $d['fees']['excludes'] = array_values(array_filter($d['fees']['excludes'], fn ($x) => stripos($x, 'laptop') === false)); },
            'the laptop requirement is missing' => function (&$d) { $d['fees']['admission'] = array_values(array_filter($d['fees']['admission'], fn ($x) => stripos($x, 'laptop') === false)); },
            'guide price ₦30,000 to ₦25,000 runs backwards' => function (&$d) { $d['store']['packages'][0]['priceMin'] = 30000; },
            'package id "beginner-electronics" is used twice' => function (&$d) { $d['store']['packages'][1]['id'] = 'beginner-electronics'; },
            '#pricing is not a section of /bootcamp' => function (&$d) { $d['hero']['onThisPage'][0]['href'] = '#pricing'; },
            'not academy' => function (&$d) { $d['hero']['title'] = 'The OKHub Academy.'; },
            'not kids' => function (&$d) { $d['hero']['intro'] = 'Coding for kids aged {ageRange}.'; },
            'internal planning figure' => function (&$d) { $d['store']['intro'] = 'Store revenue funds the lab equipment budget.'; },
        ];
        foreach ($cases as $needle => $change) {
            $this->assertRefused('bootcamp', $change, $needle);
        }

        // The seed's plan passes, and a consistent change (a fifth month of four weeks) saves.
        $entry = $this->entry('bootcamp');
        $data = $entry->data;
        $data['cohort']['months'] = 5;
        $data['cohort']['weeks'] = 20;
        $extra = $data['curriculum']['months'][3];
        $extra['id'] = 'month-5';
        $extra['month'] = 5;
        $extra['weeks'] = array_map(fn ($w) => [...$w, 'week' => $w['week'] + 4], $extra['weeks']);
        $data['curriculum']['months'][] = $extra;
        $this->content->save('bootcamp', $data, $entry);
        $this->assertSame(20, $entry->fresh()->data['cohort']['weeks']);
    }

    public function test_schools_page_keeps_its_anchors_kits_options_and_banned_claims(): void
    {
        $this->assertRefused('schools', function (&$d) { $d['hero']['onThisPage'][0]['href'] = '#pricing'; }, 'not a section of /schools');
        $this->assertRefused('schools', function (&$d) { $d['parts']['items'][0]['href'] = '#nowhere'; }, 'not a section of /schools');
        $this->assertRefused('schools', function (&$d) { $d['studentLab']['pathway'][0]['kits'][] = 'no-such-kit'; }, 'not in the catalogue');
        $this->assertRefused('schools', function (&$d) { $d['staff']['options'][1]['key'] = 'intensive'; }, 'academy');
        $this->assertRefused('schools', function (&$d) { $d['roles']['okhub'][] = 'Exam results guaranteed'; }, 'guarantee');
        $this->assertRefused('schools', function (&$d) { $d['cta']['body'] = 'Training costs ₦250,000 per teacher.'; }, 'typed naira price');
        $this->assertRefused('schools', function (&$d) { $d['parts']['items'][2]['detail'] = '{kitTotal} kits.'; }, '{kitTotal}');
        $this->assertRefused('schools', function (&$d) { $d['hero']['intro'] = 'Already in 50+ schools across the state.'; }, 'N+');
    }

    public function test_schools_page_takes_its_tokens_and_a_part_without_read_more(): void
    {
        $entry = $this->entry('schools');
        $data = $entry->data;
        unset($data['parts']['items'][0]['href']);
        $data['labPacks']['intro'] = 'Discounts: {packDiscounts}.';
        $this->content->save('schools', $data, $entry);
        $this->assertArrayNotHasKey('href', $entry->fresh()->data['parts']['items'][0]);
        $this->assertSame('Discounts: {packDiscounts}.', $entry->fresh()->data['labPacks']['intro']);
    }

    public function test_studio_page_counts_instead_of_claiming(): void
    {
        $this->assertRefused('studio', function (&$d) { $d['numbers']['items'][0]['label'] = '5,200 jobs enabled'; }, 'impact claim');
        $this->assertRefused('studio', function (&$d) { $d['hero']['stats'][0]['count'] = 'trained'; }, 'count');
        $this->assertRefused('studio', function (&$d) { $d['hero']['stats'][] = ['count' => 'bootcamp', 'label' => 'Again']; }, 'hero.stats');
        $this->assertRefused('studio', function (&$d) { $d['hero']['intro'] = 'Over 500+ trained.'; }, 'N+');
        $this->assertRefused('studio', function (&$d) { $d['levels']['items'][3]['id'] = 'primary'; }, 'training');
        $this->assertRefused('studio', function (&$d) { $d['cta']['primary']['href'] = 'https://example.com'; }, 'href');
        $this->assertRefused('studio', function (&$d) { $d['services']['catalogue'][1]['href'] = $d['services']['catalogue'][0]['href']; }, 'services.catalogue');
        $this->assertRefused('studio', function (&$d) {
            $d['services']['catalogue'] = array_values(array_filter($d['services']['catalogue'], fn ($s) => ! str_contains($s['href'], 'cctv')));
        }, 'CCTV & Access Control');
    }

    public function test_security_page_refuses_prices_brands_and_warranties(): void
    {
        $this->assertRefused('security', function (&$d) { $d['QUOTE_CHECKLIST'][] = 'Cameras from ₦45,000'; }, 'price');
        $this->assertRefused('security', function (&$d) { $d['EQUIPMENT'][0]['items'][] = 'Hikvision dome camera'; }, 'brand');
        $this->assertRefused('security', function (&$d) { $d['SECURITY_TRACKS'][0]['summary'] .= ' Two-year warranty.'; }, 'warranty');
        $this->assertRefused('security', function (&$d) { $d['SECURITY_TRACKS'][0]['enquiry'] = 'Call 08031234567 about CCTV'; }, 'phone');
    }

    public function test_security_page_keeps_its_three_tracks_and_survey_and_handover(): void
    {
        $this->assertRefused('security', function (&$d) { $d['SECURITY_TRACKS'][2]['id'] = 'training'; }, 'installation');
        $this->assertRefused('security', function (&$d) { foreach ($d['INSTALL_STEPS'] as &$s) { $s['title'] = str_ireplace('survey', 'visit', $s['title']); } }, 'survey');
    }

    public function test_kits_refuse_list_price_below_price_and_claims(): void
    {
        $this->assertRefused('kits', function (&$d) { $d['listPrice'] = $d['price']; }, 'listPrice');
        $this->assertRefused('kits', function (&$d) { $d['tagline'] = 'Our best-selling kit'; }, 'popularity');
        $this->assertRefused('kits', function (&$d) { $d['chapters'] = [21]; }, 'chapters');
    }

    public function test_lab_refuses_third_party_work_and_publication_claims(): void
    {
        $this->assertRefused('lab', function (&$d) { $d['summary'] = 'Based on the NVIDIA course.'; }, 'NVIDIA');
        $this->assertRefused('lab', function (&$d) { $d['status'] = 'Published in Nature'; }, 'publication');
        $this->assertRefused('lab', function (&$d) { $d['summary'] = 'Runs on 10.0.0.12'; }, 'server address');
    }

    public function test_portfolio_refuses_unsourced_figures_and_claims(): void
    {
        $this->assertRefused('portfolio', function (&$d) { $d['impact'] = 'Now running in 500+ restaurants.'; }, 'N+', 'iot-home');
        $this->assertRefused('portfolio', function (&$d) { $d['intro'] .= ' Hundreds of students trained on it.'; }, 'impact claim', 'iot-home');
        $this->assertRefused('portfolio', function (&$d) { $d['features'][0] = 'Lights '."\u{2014}".' locks.'; }, 'em dash', 'iot-home');
        // Results nobody measured: the claims the case studies used to make.
        $this->assertRefused('portfolio', function (&$d) { $d['impact'] = 'Helped hundreds of farmers raise their yields.'; }, 'scale claim', 'ai-agriculture');
        $this->assertRefused('portfolio', function (&$d) { $d['impact'] = 'Protected millions in digital assets.'; }, 'scale claim', 'credit-card-fraud');
        $this->assertRefused('portfolio', function (&$d) { $d['summary'] = 'Fraud detection with a 99.8% accuracy rate on live card data.'; }, 'accuracy or success figure', 'credit-card-fraud');
        $this->assertRefused('portfolio', function (&$d) { $d['impact'] = 'Revolutionized customer service quality assurance for call centres.'; }, 'superlative', 'speech-emotion');
    }

    public function test_portfolio_keeps_its_shape(): void
    {
        $this->assertRefused('portfolio', function (&$d) { $d['card']['src'] = 'https://example.com/photo.webp'; }, 'card', 'iot-home');
        $this->assertRefused('portfolio', function (&$d) { $d['features'] = ['Only one line here']; }, 'features', 'iot-home');
        $this->assertRefused('portfolio', function (&$d) { $d['tags'] = ['IoT', 'iot']; }, 'tag is listed twice', 'iot-home');
        $this->assertRefused('portfolio', function (&$d) { $d['seo']['description'] = 'Too short.'; }, 'description', 'iot-home');
        $this->assertRefused('portfolio', function (&$d) { unset($d['artifactsHeading']); }, 'need a heading', 'hydroponics');
        $this->assertRefused('portfolio', function (&$d) { $d['artifacts'][] = $d['artifacts'][0]; }, 'listed twice', 'hydroponics');
        $this->assertRefused('portfolio', function (&$d) { $d['artifactsNote'] = 'Click to enlarge'; }, 'no build files', 'iot-home');
    }

    public function test_portfolio_projects_can_be_created_but_not_with_a_taken_slug(): void
    {
        $data = $this->entry('portfolio', 'iot-home')->data;
        try {
            $this->content->save('portfolio', $data);
            $this->fail('duplicate slug was accepted');
        } catch (InvalidContent $e) {
            $this->assertStringContainsString('already used', implode(' ', $e->problems));
        }

        $data['slug'] = 'water-meter';
        $data['title'] = 'Prepaid Water Meter';
        $created = $this->content->save('portfolio', $data);
        $this->assertSame('water-meter', $created->key);
    }

    public function test_portfolio_page_refuses_typed_counts_unknown_tokens_and_twin_buttons(): void
    {
        $this->assertRefused('portfolio-page', function (&$d) { $d['hero']['counts'] = '40+ projects shipped.'; }, 'N+');
        $this->assertRefused('portfolio-page', function (&$d) { $d['hero']['counts'] = '{clients} clients so far.'; }, '{clients} is not a known value');
        $this->assertRefused('portfolio-page', function (&$d) { $d['cta']['secondary']['href'] = $d['cta']['primary']['href'].'/'; }, 'same page');
        $this->assertRefused('portfolio-page', function (&$d) { $d['hero']['primary']['href'] = 'https://example.com'; }, 'primary');
        $this->assertRefused('portfolio-page', function (&$d) { $d['caseStudy']['cardCta'] = ''; }, 'cardCta');

        $entry = $this->entry('portfolio-page');
        $data = $entry->data;
        $data['hero']['counts'] = '{projects} builds, {withFiles} with the drawings.';
        $this->content->save('portfolio-page', $data, $entry);
        $this->assertSame('{projects} builds, {withFiles} with the drawings.', $entry->fresh()->data['hero']['counts']);
    }

    public function test_practices_and_kits_cannot_be_created_from_the_admin(): void
    {
        $data = $this->entry('kits')->data;
        $data['slug'] = 'a-brand-new-kit';
        $this->expectException(InvalidContent::class);
        $this->content->save('kits', $data);
    }

    public function test_products_can_be_created_but_not_with_a_taken_slug(): void
    {
        $data = $this->entry('products')->data;
        try {
            $this->content->save('products', $data);
            $this->fail('duplicate slug was accepted');
        } catch (InvalidContent $e) {
            $this->assertStringContainsString('already used', implode(' ', $e->problems));
        }

        $data['slug'] = 'brand-new-product';
        $created = $this->content->save('products', $data);
        $this->assertSame('brand-new-product', $created->key);
        $this->assertSame(1, $created->revision);
    }

    public function test_restoring_a_revision_brings_back_old_content_as_a_new_revision(): void
    {
        $entry = $this->entry('bootcamp-projects');
        $original = $entry->data;
        $edited = $original;
        $edited['summary'] = 'Changed.';
        $this->content->save('bootcamp-projects', $edited, $entry);

        $first = $entry->fresh()->revisions()->where('revision', 1)->firstOrFail();
        $restored = $this->content->restore($first);

        $this->assertSame($original, $restored->data);
        $this->assertSame(3, $restored->revision);
    }

    public function test_normalizer_cleans_admin_form_state_into_contract_shape(): void
    {
        $normalized = app(ContentNormalizer::class)->normalize('kits', [
            'slug' => ' ignite-genesis ',
            'price' => '15000',
            'variants' => ['6b3e-uuid' => ['label' => 'UNO', 'price' => '9000']],
            'contents' => ['a' => 'One', 'b' => '', 'c' => 'Two'],
            'chapters' => ['4', '5'],
        ]);
        $this->assertSame('ignite-genesis', $normalized['slug']);
        $this->assertSame(15000, $normalized['price']);
        $this->assertSame([['label' => 'UNO', 'price' => 9000]], $normalized['variants']);
        $this->assertSame(['One', 'Two'], $normalized['contents']);
        $this->assertSame([4, 5], $normalized['chapters']);

        $product = app(ContentNormalizer::class)->normalize('products', ['url' => '', 'reel' => null, 'name' => '']);
        $this->assertArrayNotHasKey('url', $product, 'an empty optional field is dropped');
        $this->assertArrayNotHasKey('reel', $product);
        $this->assertSame('', $product['name'], 'an empty required field stays, so it is reported');

        $work = app(ContentNormalizer::class)->normalize('practices', ['groups' => [['work' => [
            ['kind' => 'product', 'slug' => 'oics', 'title' => null, 'image' => ''],
        ]]]]);
        $this->assertSame([['kind' => 'product', 'slug' => 'oics']], $work['groups'][0]['work']);
    }

    public function test_service_pages_refuse_unsourced_claims_typed_contacts_and_external_note_links(): void
    {
        $this->assertRefused('services', function (&$d) { $d['tagline'] = 'Trusted by 200+ clients.'; }, 'N+', 'networking');
        $this->assertRefused('services', function (&$d) { $d['offers'][] = 'Award-winning installs, 3 awards so far'; }, 'impact claim', 'networking');
        $this->assertRefused('services', function (&$d) { $d['offers'][0] = 'Call 08012345678 for a survey'; }, 'typed phone number', 'networking');
        $this->assertRefused('services', function (&$d) { $d['offers'][0] = 'Mail sales@example.com'; }, 'typed email address', 'networking');
        $this->assertRefused('services', function (&$d) { $d['notes'][1]['body'] = 'Read [our blog](https://example.com).'; }, 'must link to a page on this site', '3d-technologies');
        $this->assertRefused('services', function (&$d) { $d['offers'][] = $d['offers'][0]; }, 'appears twice', 'networking');
        $this->assertRefused('services', function (&$d) { $d['icon'] = 'rocket'; }, 'icon', 'networking');
        $this->assertRefused('services', function (&$d) { $d['description'] = 'Too short.'; }, 'description', 'networking');
        $this->assertRefused('services', function (&$d) { $d['tagline'] = "Networks \u{2014} reliable."; }, 'em dash', 'networking');
    }

    public function test_service_pages_take_inline_links_and_optional_parts(): void
    {
        $page = $this->entry('services', 'cybersecurity');
        $data = $page->data;
        $data['intro'] = 'Security reviews for platforms that cannot go down.';
        $data['notes'] = [['title' => 'Get started', 'body' => 'Tell us about your platform: [contact us](/contact).']];
        $this->content->save('services', $data, $page);
        $this->assertSame('Tell us about your platform: [contact us](/contact).', $page->fresh()->data['notes'][0]['body']);
    }

    public function test_company_pages_refuse_typed_figures_contacts_unknown_tokens_and_bad_links(): void
    {
        $this->assertRefused('pages', function (&$d) { $d['about']['highlights'][0]['value'] = '500+'; }, 'N+');
        $this->assertRefused('pages', function (&$d) { $d['about']['story']['body'] .= ' We have trained 1,000 learners trained.'; }, 'impact claim');
        $this->assertRefused('pages', function (&$d) { $d['contact']['highlights'][0]['value'] = '+2349069958990'; }, 'typed phone number');
        $this->assertRefused('pages', function (&$d) { $d['contact']['channels'][0]['detail'] = 'info@okhubtech.com'; }, 'typed email address');
        $this->assertRefused('pages', function (&$d) { $d['about']['highlights'][0]['value'] = '{kitCount}'; }, '{kitCount} is not a known value');
        $this->assertRefused('pages', function (&$d) { $d['contact']['description'] = 'Write to us any time at {mailto} please.'; }, 'is a link');
        $this->assertRefused('pages', function (&$d) { $d['contact']['cta']['href'] = 'https://example.com'; }, 'href');
        $this->assertRefused('pages', function (&$d) { $d['contact']['cta']['href'] = '{email}'; }, 'href');
        $this->assertRefused('pages', function (&$d) { $d['about']['secondaryCta']['href'] = $d['about']['cta']['href']; }, 'same link');
        $this->assertRefused('pages', function (&$d) { $d['contact']['channels'][] = $d['contact']['channels'][0]; }, 'contact.channels');
        $this->assertRefused('pages', function (&$d) { $d['contact']['form']['options'][0]['value'] = 'SPAM'; }, 'value');
        $this->assertRefused('pages', function (&$d) { $d['about']['seo']['description'] = 'Short.'; }, 'description');
    }

    public function test_company_pages_take_known_tokens_and_contact_links(): void
    {
        $pages = $this->entry('pages');
        $data = $pages->data;
        $data['about']['description'] = 'We have shipped {productCount} products across {sectors}. Write to {email}.';
        $data['about']['secondaryCta'] = ['label' => 'WhatsApp us', 'href' => '{whatsapp}'];
        $this->content->save('pages', $data, $pages);
        $this->assertSame('{whatsapp}', $pages->fresh()->data['about']['secondaryCta']['href']);
    }

    public function test_contact_details_refuse_a_mismatched_or_retired_number_and_a_dead_domain(): void
    {
        $this->assertRefused('site', function (&$d) { $d['phoneDisplay'] = '+234 906 995 8991'; }, 'not the same number');
        $this->assertRefused('site', function (&$d) { $d['phoneE164'] = '09069958990'; }, 'phoneE164');
        $this->assertRefused('site', function (&$d) { $d['email'] = 'hello@okhub.tech'; }, 'okhub.tech');
        $this->assertRefused('site', function (&$d) { $d['phoneE164'] = '+2348081130222'; $d['phoneDisplay'] = '+234 808 113 0222'; }, 'retired');
        $this->assertRefused('site', function (&$d) { $d['facebook'] = 'https://www.facebook.com/'; }, 'facebook');
        $this->assertRefused('site', function (&$d) { $d['bank']['accountNumber'] = '12345'; }, 'accountNumber');
        $this->assertRefused('site', function (&$d) { $d['email'] = 'not an email'; }, 'email');
    }

    public function test_contact_details_can_change(): void
    {
        $site = $this->entry('site');
        $data = $site->data;
        $data['email'] = 'hello@okhubtech.com';
        $data['phoneE164'] = '+2348000000001';
        $data['phoneDisplay'] = '+234 800 000 0001';
        $this->content->save('site', $data, $site);
        $this->assertSame('+2348000000001', $site->fresh()->data['phoneE164']);
    }
}
