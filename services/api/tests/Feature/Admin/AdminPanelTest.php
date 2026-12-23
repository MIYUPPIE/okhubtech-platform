<?php

namespace Tests\Feature\Admin;

use App\Filament\Resources\ContactSubmissions\Pages\ViewContactSubmission;
use App\Filament\Resources\Products\Pages\CreateProduct;
use App\Filament\Resources\Products\Pages\EditProduct;
use App\Filament\Resources\Products\Pages\ListProduct;
use App\Mail\ContactSubmissionReceived;
use App\Models\ContactSubmission;
use App\Models\ContentEntry;
use App\Models\User;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Livewire\Livewire;
use Tests\TestCase;

final class AdminPanelTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('okhub:content-import')->assertSuccessful();
        Filament::setCurrentPanel(Filament::getPanel('admin'));
    }

    public function test_guests_are_sent_to_login(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
    }

    public function test_only_admins_and_editors_get_in(): void
    {
        $this->actingAs(User::factory()->create())->get('/admin')->assertForbidden();
        $this->actingAs(User::factory()->editor()->create())->get('/admin')->assertOk();
        $this->actingAs(User::factory()->admin()->create())->get('/admin')->assertOk();
    }

    public function test_every_section_renders_for_an_admin(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        foreach (['content/products', 'content/kits', 'content/lab', 'content/practices', 'content/bootcamp-projects', 'content/security', 'content/home', 'content/portfolio', 'content/portfolio-page', 'content/services', 'content/pages', 'content/site', 'content/nfc', 'content/bootcamp', 'content/schools', 'content/studio', 'contact-submissions', 'newsletter-subscribers', 'users'] as $path) {
            $this->get("/admin/{$path}")->assertOk();
        }
        foreach (ContentEntry::query()->get()->unique('collection') as $entry) {
            $this->get("/admin/content/{$entry->collection}/{$entry->id}/edit")->assertOk();
        }
    }

    public function test_dashboard_shows_what_needs_attention(): void
    {
        ContactSubmission::create(['name' => 'Ada', 'email' => 'ada@example.com', 'interest' => 'CCTV', 'message' => 'Quote for four cameras please.', 'status' => 'new']);
        $this->actingAs(User::factory()->editor()->create())->get('/admin')->assertOk();
        // Widgets load lazily, so render it directly.
        Livewire::test(\App\Filament\Widgets\SiteOverview::class)
            ->assertSee('New messages')
            ->assertSee('Nothing waiting on anyone', escape: false)
            ->assertSee('Newsletter subscribers');
    }

    public function test_signing_in_records_the_time(): void
    {
        $user = User::factory()->editor()->create(['password' => 'correct-horse-battery']);
        $this->assertNull($user->last_login_at);
        $this->assertTrue(auth()->attempt(['email' => $user->email, 'password' => 'correct-horse-battery']));
        $this->assertNotNull($user->fresh()->last_login_at);
    }

    public function test_editors_cannot_manage_the_team(): void
    {
        $this->actingAs(User::factory()->editor()->create())->get('/admin/users')->assertForbidden();
    }

    public function test_editing_through_the_form_saves_a_revision_and_reaches_the_api(): void
    {
        $user = User::factory()->editor()->create();
        $this->actingAs($user);
        $product = ContentEntry::query()->inCollection('products')->orderBy('position')->firstOrFail();

        Livewire::test(EditProduct::class, ['record' => $product->getRouteKey()])
            ->fillForm(['data.tagline' => 'A sharper tagline for the index card.'])
            ->call('save')
            ->assertHasNoFormErrors();

        $product->refresh();
        $this->assertSame('A sharper tagline for the index card.', $product->data['tagline']);
        $this->assertSame(2, $product->revision);
        $this->assertSame($user->id, $product->updated_by);
        $this->assertSame($product->data, $product->revisions()->first()->data);
        $this->assertSame('A sharper tagline for the index card.', $this->getJson('/api/v1/content/products')->json('items.0.tagline'));
    }

    /** Opening and saving any entry without touching it must leave its content byte-for-byte equal. */
    public function test_the_form_round_trips_every_seed_item_unchanged(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $pages = [
            'products' => \App\Filament\Resources\Products\Pages\EditProduct::class,
            'kits' => \App\Filament\Resources\Kits\Pages\EditKit::class,
            'lab' => \App\Filament\Resources\Lab\Pages\EditLab::class,
            'practices' => \App\Filament\Resources\Practices\Pages\EditPractice::class,
            'bootcamp-projects' => \App\Filament\Resources\BootcampProjects\Pages\EditBootcampProject::class,
            'security' => \App\Filament\Resources\Security\Pages\EditSecurity::class,
            'home' => \App\Filament\Resources\Home\Pages\EditHome::class,
            'portfolio' => \App\Filament\Resources\Portfolio\Pages\EditPortfolio::class,
            'portfolio-page' => \App\Filament\Resources\PortfolioPage\Pages\EditPortfolioPage::class,
            'services' => \App\Filament\Resources\ServicePages\Pages\EditServicePage::class,
            'pages' => \App\Filament\Resources\CompanyPages\Pages\EditCompanyPages::class,
            'site' => \App\Filament\Resources\SiteContact\Pages\EditSiteContact::class,
            'nfc' => \App\Filament\Resources\NfcPage\Pages\EditNfcPage::class,
            'bootcamp' => \App\Filament\Resources\BootcampPage\Pages\EditBootcampPage::class,
            'schools' => \App\Filament\Resources\SchoolsPage\Pages\EditSchoolsPage::class,
            'studio' => \App\Filament\Resources\StudioPage\Pages\EditStudioPage::class,
        ];
        foreach ($pages as $collection => $page) {
            foreach (ContentEntry::query()->inCollection($collection)->get() as $entry) {
                $before = $entry->data;
                Livewire::test($page, ['record' => $entry->getRouteKey()])->call('save')->assertHasNoFormErrors();
                $this->assertSame(self::canonical($before), self::canonical($entry->fresh()->data), "{$collection}/{$entry->key} changed on a no-op save");
            }
        }
    }

    /** Clearing the line above the home headline in the form stores no line, not an empty one. */
    public function test_clearing_the_home_eyebrow_in_the_form_removes_it(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $home = ContentEntry::query()->inCollection('home')->firstOrFail();
        $page = \App\Filament\Resources\Home\Pages\EditHome::class;

        Livewire::test($page, ['record' => $home->getRouteKey()])
            ->fillForm(['data.hero.eyebrow' => 'Mokola, Ibadan', 'data.faq.heading' => 'Things people ask'])
            ->call('save')
            ->assertHasNoFormErrors();
        $this->assertSame('Mokola, Ibadan', $home->fresh()->data['hero']['eyebrow']);
        $this->assertSame('Things people ask', $this->getJson('/api/v1/content/home')->json('document.faq.heading'));

        Livewire::test($page, ['record' => $home->getRouteKey()])
            ->fillForm(['data.hero.eyebrow' => '   '])
            ->call('save')
            ->assertHasNoFormErrors();
        $this->assertArrayNotHasKey('eyebrow', $home->fresh()->data['hero']);
        $this->getJson('/api/v1/content/home')->assertJsonMissingPath('document.hero.eyebrow');
    }

    /** The form lists the tokens an editor may use, from the generated contract. */
    public function test_the_home_form_shows_the_tokens(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $home = ContentEntry::query()->inCollection('home')->firstOrFail();

        $this->get('/admin/content/home/'.$home->getRouteKey().'/edit')
            ->assertOk()
            ->assertSee('{kitFrom}', false)
            ->assertSee('Who it is for');
    }

    /** Clearing a project's optional result in the form stores no result, not an empty one. */
    public function test_clearing_a_portfolio_result_in_the_form_removes_it(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $entry = ContentEntry::query()->inCollection('portfolio')->where('key', 'iot-home')->firstOrFail();
        $this->assertArrayHasKey('impact', $entry->data);

        Livewire::test(\App\Filament\Resources\Portfolio\Pages\EditPortfolio::class, ['record' => $entry->getRouteKey()])
            ->fillForm(['data.impact' => ''])
            ->call('save')
            ->assertHasNoFormErrors();
        $this->assertArrayNotHasKey('impact', $entry->fresh()->data);
        $served = collect($this->getJson('/api/v1/content/portfolio')->json('items'))->firstWhere('slug', 'iot-home');
        $this->assertArrayNotHasKey('impact', $served);
    }

    /** The portfolio index form lists its count tokens, from the generated contract. */
    public function test_the_portfolio_page_form_shows_the_tokens(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $page = ContentEntry::query()->inCollection('portfolio-page')->firstOrFail();

        $this->get('/admin/content/portfolio-page/'.$page->getRouteKey().'/edit')
            ->assertOk()
            ->assertSee('{projects}', false)
            ->assertSee('{withFiles}', false);
    }

    /** A price edited in the admin form reaches the API as a whole number, and a rising break is refused. */
    public function test_editing_nfc_prices_through_the_form(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $nfc = ContentEntry::query()->inCollection('nfc')->firstOrFail();
        $page = \App\Filament\Resources\NfcPage\Pages\EditNfcPage::class;

        $component = Livewire::test($page, ['record' => $nfc->getRouteKey()]);
        $breaks = $component->get('data.data.pricing.breaks.keyfob');
        $first = array_key_first($breaks);
        $component
            ->set("data.data.pricing.breaks.keyfob.{$first}.unit", '6500')
            ->set('data.data.hero.title', 'Design it. Price it. Order it today.')
            ->call('save')
            ->assertHasNoFormErrors();
        $this->assertSame(6500, $nfc->fresh()->data['pricing']['breaks']['keyfob'][0]['unit']);
        $this->assertSame(6500, $this->getJson('/api/v1/content/nfc')->json('document.pricing.breaks.keyfob.0.unit'));
        $this->assertSame('Design it. Price it. Order it today.', $this->getJson('/api/v1/content/nfc')->json('document.hero.title'));

        $revision = $nfc->fresh()->revision;
        $second = array_keys($breaks)[1];
        Livewire::test($page, ['record' => $nfc->getRouteKey()])
            ->set("data.data.pricing.breaks.keyfob.{$second}.unit", '99000')
            ->call('save')
            ->assertNotified();
        $this->assertSame($revision, $nfc->fresh()->revision, 'a rising break must not be saved');
    }

    /** Tuition and a week's work edited in the bootcamp form reach the API as the numbers the page fills {tuition} from; a plan that stops adding up is not saved. */
    public function test_editing_the_bootcamp_cohort_through_the_form(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $entry = ContentEntry::query()->inCollection('bootcamp')->firstOrFail();
        $page = \App\Filament\Resources\BootcampPage\Pages\EditBootcampPage::class;

        Livewire::test($page, ['record' => $entry->getRouteKey()])
            ->fillForm(['data.cohort.tuitionNaira' => '165000', 'data.cohort.intake' => '2028 cohort'])
            ->call('save')
            ->assertHasNoFormErrors();
        $this->assertSame(165000, $this->getJson('/api/v1/content/bootcamp')->json('document.cohort.tuitionNaira'));
        $this->assertSame('2028 cohort', $this->getJson('/api/v1/content/bootcamp')->json('document.cohort.intake'));

        $revision = $entry->fresh()->revision;
        Livewire::test($page, ['record' => $entry->getRouteKey()])
            ->fillForm(['data.cohort.theoryPercent' => '25'])
            ->call('save')
            ->assertNotified();
        $this->assertSame($revision, $entry->fresh()->revision, 'practical and theory that do not add up to 100 must not be saved');
    }

    /** Each page form shows its tokens and its tabs. */
    public function test_the_page_forms_show_their_tabs_and_tokens(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        foreach (['nfc' => ['Prices', 'Cards'], 'bootcamp' => ['{BuildCount}', '{tuition}', 'Cohort and hero', 'Fees and store'], 'schools' => ['{packDiscounts}', 'Staff training'], 'studio' => ['Bootcamp and numbers', 'Bootcamp builds']] as $collection => $needles) {
            $entry = ContentEntry::query()->inCollection($collection)->firstOrFail();
            $response = $this->get("/admin/content/{$collection}/".$entry->getRouteKey().'/edit')->assertOk();
            foreach ($needles as $needle) {
                $response->assertSee($needle, false);
            }
        }
    }

    public function test_a_refused_save_changes_nothing(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $product = ContentEntry::query()->inCollection('products')->orderBy('position')->firstOrFail();

        Livewire::test(EditProduct::class, ['record' => $product->getRouteKey()])
            ->fillForm(['data.tagline' => "Quick \u{2014} and clean"])
            ->call('save')
            ->assertNotified();

        $this->assertSame(1, $product->fresh()->revision);
    }

    public function test_creating_a_product_from_the_admin(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        Livewire::test(CreateProduct::class)
            ->fillForm([
                'published' => true,
                'data.slug' => 'gate-pass',
                'data.name' => 'Gate Pass',
                'data.tagline' => 'QR visitor passes for estates.',
                'data.sector' => 'Security',
                // A simple repeater holds each line as ['value' => ...] until it is saved.
                'data.summary' => [['value' => 'Residents issue a pass from their phone.'], ['value' => 'The gate scans it and logs the visit.']],
                'data.highlights' => [['value' => 'Works offline at the gate'], ['value' => 'One-time codes'], ['value' => 'Visit log per resident']],
                'data.stack' => ['Laravel', 'Flutter'],
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $items = collect($this->getJson('/api/v1/content/products')->json('items'))->keyBy('slug');
        $this->assertSame(['Residents issue a pass from their phone.', 'The gate scans it and logs the visit.'], $items['gate-pass']['summary'] ?? null);
    }

    public function test_reorder_is_available_on_lists(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        Livewire::test(ListProduct::class)->assertOk()->assertCanSeeTableRecords(ContentEntry::query()->inCollection('products')->get());
    }

    public function test_opening_a_new_message_marks_it_open(): void
    {
        $this->actingAs(User::factory()->editor()->create());
        $message = ContactSubmission::create([
            'name' => 'Ada', 'email' => 'ada@example.com', 'interest' => 'CCTV', 'message' => 'Please quote for four cameras.', 'status' => 'new',
        ]);
        Livewire::test(ViewContactSubmission::class, ['record' => $message->getRouteKey()])->assertOk();
        $this->assertSame('open', $message->fresh()->status);
    }

    public function test_contact_form_emails_the_team_and_traps_bots(): void
    {
        Mail::fake();
        $payload = ['name' => 'Ada Obi', 'email' => 'ada@example.com', 'interest' => 'Training', 'message' => 'I want to join the next cohort.'];

        $this->postJson('/api/v1/contact', $payload)->assertCreated()->assertJsonPath('reference', 'OKH-000001');
        Mail::assertSent(ContactSubmissionReceived::class, fn ($m) => $m->hasTo('info@okhubtech.com') && $m->hasReplyTo('ada@example.com'));

        $this->postJson('/api/v1/contact', [...$payload, 'website' => 'http://spam.example'])->assertCreated();
        $this->assertSame('spam', ContactSubmission::query()->latest('id')->first()->status);
        Mail::assertSentCount(1);
    }

    public function test_admin_command_creates_an_admin_without_a_password_argument(): void
    {
        putenv('OKHUB_ADMIN_PASSWORD=correct-horse-battery');
        try {
            $this->artisan('okhub:admin', ['email' => 'Boss@OKHubTech.com'])->assertSuccessful();
        } finally {
            putenv('OKHUB_ADMIN_PASSWORD');
        }
        $user = User::query()->where('email', 'boss@okhubtech.com')->firstOrFail();
        $this->assertSame('admin', $user->role);
        $this->assertTrue($user->canAccessPanel(Filament::getPanel('admin')));
    }

    /** JSON objects have no key order; lists do. Sort object keys only. */
    private static function canonical(mixed $value): mixed
    {
        if (! is_array($value)) {
            return $value;
        }
        $value = array_map(self::canonical(...), $value);
        if (! array_is_list($value)) {
            ksort($value);
        }

        return $value;
    }

    /** Service pages, About and Contact, and contact details: an edit in the form reaches the API; optional parts clear cleanly. */
    public function test_service_pages_about_contact_and_contact_details_save_from_the_form(): void
    {
        $this->actingAs(User::factory()->admin()->create());

        $networking = ContentEntry::query()->inCollection('services')->where('key', 'networking')->firstOrFail();
        Livewire::test(\App\Filament\Resources\ServicePages\Pages\EditServicePage::class, ['record' => $networking->getRouteKey()])
            ->fillForm(['data.tagline' => 'Networks that stay up.', 'data.intro' => 'Campus and data centre networks, designed and installed.'])
            ->call('save')
            ->assertHasNoFormErrors();
        $item = collect($this->getJson('/api/v1/content/services')->json('items'))->firstWhere('slug', 'networking');
        $this->assertSame('Networks that stay up.', $item['tagline']);

        Livewire::test(\App\Filament\Resources\ServicePages\Pages\EditServicePage::class, ['record' => $networking->getRouteKey()])
            ->fillForm(['data.intro' => '  '])
            ->call('save')
            ->assertHasNoFormErrors();
        $this->assertArrayNotHasKey('intro', $networking->fresh()->data, 'a cleared intro is removed, not stored empty');

        $pages = ContentEntry::query()->inCollection('pages')->firstOrFail();
        Livewire::test(\App\Filament\Resources\CompanyPages\Pages\EditCompanyPages::class, ['record' => $pages->getRouteKey()])
            ->fillForm(['data.about.title' => 'We build for the problem in front of us.', 'data.contact.form.title' => 'Write to us.'])
            ->call('save')
            ->assertHasNoFormErrors();
        $this->assertSame('We build for the problem in front of us.', $this->getJson('/api/v1/content/pages')->json('document.about.title'));
        $this->assertSame('Write to us.', $this->getJson('/api/v1/content/pages')->json('document.contact.form.title'));

        $site = ContentEntry::query()->inCollection('site')->firstOrFail();
        Livewire::test(\App\Filament\Resources\SiteContact\Pages\EditSiteContact::class, ['record' => $site->getRouteKey()])
            ->fillForm(['data.location' => 'Bodija, Ibadan, Oyo State, Nigeria'])
            ->call('save')
            ->assertHasNoFormErrors();
        $this->assertSame('Bodija, Ibadan, Oyo State, Nigeria', $this->getJson('/api/v1/content/site')->json('document.location'));
    }

    /** The About and Contact form lists the tokens an editor may use, from the generated contract. */
    public function test_the_pages_form_shows_the_tokens_and_service_pages_cannot_be_added(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $pages = ContentEntry::query()->inCollection('pages')->firstOrFail();

        $this->get('/admin/content/pages/'.$pages->getRouteKey().'/edit')
            ->assertOk()
            ->assertSee('{productCount}', false)
            ->assertSee('Contact: form and channels');
        $this->get('/admin/content/services/create')->assertForbidden();
        $this->get('/admin/content/site/create')->assertForbidden();
    }

    /** A wrong phone number is refused in the form and nothing is written. */
    public function test_a_mismatched_phone_number_is_refused(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $site = ContentEntry::query()->inCollection('site')->firstOrFail();
        $before = $site->data;

        Livewire::test(\App\Filament\Resources\SiteContact\Pages\EditSiteContact::class, ['record' => $site->getRouteKey()])
            ->fillForm(['data.phoneDisplay' => '+234 800 000 0000'])
            ->call('save');
        $this->assertSame($before, $site->fresh()->data);
    }
}
