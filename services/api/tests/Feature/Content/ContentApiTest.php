<?php

namespace Tests\Feature\Content;

use App\Content\ContentRepository;
use App\Models\ContentEntry;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class ContentApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('okhub:content-import')->assertSuccessful();
    }

    private function seedOf(string $collection): array
    {
        return json_decode((string) file_get_contents(database_path("content/{$collection}.json")), true);
    }

    public function test_import_loads_every_seed_item_and_is_idempotent(): void
    {
        foreach (['products', 'kits', 'lab', 'practices', 'bootcamp-projects', 'portfolio'] as $collection) {
            $this->assertSame(count($this->seedOf($collection)), ContentEntry::query()->inCollection($collection)->count(), $collection);
        }
        $this->assertSame(1, ContentEntry::query()->inCollection('security')->count());
        $this->assertSame(1, ContentEntry::query()->inCollection('home')->count());
        $this->assertSame(1, ContentEntry::query()->inCollection('portfolio-page')->count());
        $this->assertSame(12, ContentEntry::query()->inCollection('portfolio')->count(), 'the twelve case studies');
        $this->assertSame(count($this->seedOf('services')), ContentEntry::query()->inCollection('services')->count());
        $this->assertSame(1, ContentEntry::query()->inCollection('pages')->count());
        $this->assertSame(1, ContentEntry::query()->inCollection('site')->count());
        foreach (['nfc', 'bootcamp', 'schools', 'studio'] as $document) {
            $this->assertSame(1, ContentEntry::query()->inCollection($document)->count(), $document);
        }

        $before = ContentEntry::query()->sum('revision');
        $this->artisan('okhub:content-import')->assertSuccessful();
        $this->assertSame($before, ContentEntry::query()->sum('revision'), 'a second import must not touch anything');
    }

    public function test_import_does_not_overwrite_admin_edits_unless_forced(): void
    {
        $kit = ContentEntry::query()->inCollection('kits')->firstOrFail();
        $data = $kit->data;
        $data['tagline'] = 'Edited in the admin.';
        app(ContentRepository::class)->save('kits', $data, $kit);

        $this->artisan('okhub:content-import', ['collection' => ['kits']])->assertSuccessful();
        $this->assertSame('Edited in the admin.', $kit->fresh()->data['tagline']);

        $this->artisan('okhub:content-import', ['collection' => ['kits'], '--force' => true])->assertSuccessful();
        $this->assertNotSame('Edited in the admin.', $kit->fresh()->data['tagline']);
        $this->assertSame(3, $kit->fresh()->revisions()->count(), 'import, edit and forced import are all kept');
    }

    public function test_serves_a_collection_in_seed_order_exactly_as_seeded(): void
    {
        $response = $this->getJson('/api/v1/content/products')->assertOk();
        $response->assertJsonPath('collection', 'products')->assertJsonPath('kind', 'collection');
        $this->assertSame($this->seedOf('products'), $response->json('items'));
        $this->assertMatchesRegularExpression('/^[0-9a-f]{16}$/', $response->json('version'));
    }

    public function test_serves_a_document(): void
    {
        $this->getJson('/api/v1/content/security')
            ->assertOk()
            ->assertJsonPath('kind', 'document')
            ->assertJsonPath('document', $this->seedOf('security'));
    }

    public function test_serves_the_home_page_document(): void
    {
        $this->getJson('/api/v1/content/home')
            ->assertOk()
            ->assertJsonPath('collection', 'home')
            ->assertJsonPath('kind', 'document')
            ->assertJsonPath('document', $this->seedOf('home'))
            ->assertJsonMissingPath('document.hero.eyebrow');
    }

    public function test_serves_the_portfolio_and_its_index_page(): void
    {
        $this->getJson('/api/v1/content/portfolio')
            ->assertOk()
            ->assertJsonPath('kind', 'collection')
            ->assertJsonPath('items', $this->seedOf('portfolio'))
            ->assertJsonPath('items.0.slug', 'serving-robot');
        $this->getJson('/api/v1/content/portfolio-page')
            ->assertOk()
            ->assertJsonPath('kind', 'document')
            ->assertJsonPath('document', $this->seedOf('portfolio-page'));
    }

    public function test_serves_the_nfc_bootcamp_schools_and_studio_documents_as_seeded(): void
    {
        foreach (['nfc', 'bootcamp', 'schools', 'studio'] as $document) {
            $this->getJson("/api/v1/content/{$document}")
                ->assertOk()
                ->assertJsonPath('collection', $document)
                ->assertJsonPath('kind', 'document')
                ->assertJsonPath('document', $this->seedOf($document));
        }
        // Prices reach the browser as whole naira, keyed by card.
        $this->getJson('/api/v1/content/nfc')
            ->assertJsonPath('document.pricing.breaks.pvc-card.0', ['minQty' => 1, 'unit' => 9000])
            ->assertJsonPath('document.pricing.setupWaivedFrom', 50);
    }

    public function test_an_nfc_price_change_reaches_the_api_with_a_new_version(): void
    {
        $before = $this->getJson('/api/v1/content/nfc')->json('version');
        $entry = ContentEntry::query()->inCollection('nfc')->firstOrFail();
        $data = $entry->data;
        $data['pricing']['breaks']['pvc-card'][0]['unit'] = 9500;
        app(ContentRepository::class)->save('nfc', $data, $entry);

        $after = $this->getJson('/api/v1/content/nfc')->assertJsonPath('document.pricing.breaks.pvc-card.0.unit', 9500);
        $this->assertNotSame($before, $after->json('version'));
    }

    public function test_unknown_collection_is_404_json(): void
    {
        $this->getJson('/api/v1/content/nope')->assertNotFound()->assertJsonStructure(['message']);
    }

    public function test_index_lists_versions_for_every_collection(): void
    {
        $this->getJson('/api/v1/content')
            ->assertOk()
            ->assertJsonStructure(['collections' => ['products' => ['kind', 'version', 'updatedAt'], 'security']]);
    }

    public function test_etag_gives_304_until_content_changes(): void
    {
        $first = $this->getJson('/api/v1/content/lab')->assertOk();
        $etag = $first->headers->get('ETag');
        $this->assertNotEmpty($etag);
        $this->assertStringContainsString('max-age=60', (string) $first->headers->get('Cache-Control'));

        $this->getJson('/api/v1/content/lab', ['If-None-Match' => $etag])->assertStatus(304);

        $item = ContentEntry::query()->inCollection('lab')->orderBy('position')->firstOrFail();
        $data = $item->data;
        $data['tagline'] = 'A new tagline.';
        app(ContentRepository::class)->save('lab', $data, $item);

        $after = $this->getJson('/api/v1/content/lab', ['If-None-Match' => $etag])->assertOk();
        $this->assertSame('A new tagline.', $after->json('items.0.tagline'));
        $this->assertNotSame($first->json('version'), $after->json('version'));
    }

    public function test_hidden_entries_are_not_served(): void
    {
        $item = ContentEntry::query()->inCollection('products')->firstOrFail();
        app(ContentRepository::class)->setPublished($item, false);

        $slugs = array_column($this->getJson('/api/v1/content/products')->json('items'), 'slug');
        $this->assertNotContains($item->key, $slugs);
        $this->assertCount(count($this->seedOf('products')) - 1, $slugs);
    }

    public function test_reordering_changes_order_and_version(): void
    {
        $before = $this->getJson('/api/v1/content/bootcamp-projects')->json();
        $ids = ContentEntry::query()->inCollection('bootcamp-projects')->orderBy('position')->pluck('id')->reverse()->values()->all();
        app(ContentRepository::class)->reorder('bootcamp-projects', $ids);

        $after = $this->getJson('/api/v1/content/bootcamp-projects')->json();
        $this->assertSame(array_reverse($before['items']), $after['items']);
        $this->assertNotSame($before['version'], $after['version']);
    }

    public function test_a_direct_model_save_also_refreshes_the_cache(): void
    {
        $this->getJson('/api/v1/content/kits');
        $kit = ContentEntry::query()->inCollection('kits')->orderBy('position')->firstOrFail();
        $kit->update(['position' => 999]);

        $items = $this->getJson('/api/v1/content/kits')->json('items');
        $this->assertSame($kit->key, end($items)['slug']);
    }

    public function test_serves_the_service_pages_about_contact_and_contact_details(): void
    {
        $response = $this->getJson('/api/v1/content/services')->assertOk()->assertJsonPath('kind', 'collection');
        $this->assertSame($this->seedOf('services'), $response->json('items'));
        $this->assertSame(
            ['3d-technologies', 'cybersecurity', 'digital-marketing', 'drone-technology', 'networking', 'renewable-energy'],
            array_column($response->json('items'), 'slug'),
        );

        $this->getJson('/api/v1/content/pages')
            ->assertOk()
            ->assertJsonPath('kind', 'document')
            ->assertJsonPath('document', $this->seedOf('pages'))
            ->assertJsonPath('document.contact.cta.href', '{mailto}');

        $this->getJson('/api/v1/content/site')
            ->assertOk()
            ->assertJsonPath('kind', 'document')
            ->assertJsonPath('document', $this->seedOf('site'))
            ->assertJsonPath('document.phoneE164', '+2349069958990');
    }
}
