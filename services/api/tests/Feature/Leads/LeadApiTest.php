<?php

namespace Tests\Feature\Leads;

use App\Content\ContentRepository;
use App\Mail\LeadReceived;
use App\Models\ContentEntry;
use App\Models\Lead;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

/** POST /api/v1/leads: every kind stored, every kind validated, kit orders priced on the server. */
final class LeadApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('okhub:content-import')->assertSuccessful();
        Mail::fake();
    }

    /** A valid lead of each kind, as the site's dialog sends it. @return array<string, array<string, mixed>> */
    public static function validLeads(): array
    {
        $base = ['name' => 'Ada Obi', 'phone' => '0803 123 4567', 'email' => 'ada@example.com'];

        return [
            'kit_order' => [...$base, 'kind' => 'kit_order', 'source_page' => '/kits/', 'details' => [
                'items' => [['slug' => 'ignite-genesis', 'qty' => 2]],
                'location' => 'Ibadan',
            ]],
            'bootcamp_application' => [...$base, 'kind' => 'bootcamp_application', 'source_page' => '/bootcamp/', 'message' => 'He loves robots.', 'details' => [
                'cohort' => '2027 cohort', 'applicant' => 'parent', 'student_name' => 'Tobi Obi', 'age' => 12, 'schedule' => 'saturdays', 'has_laptop' => true,
            ]],
            'school_proposal' => [...$base, 'kind' => 'school_proposal', 'source_page' => '/schools/', 'details' => [
                'school_name' => 'Kingspark College', 'role' => 'Principal', 'location' => 'Ibadan', 'student_count' => 240, 'wants' => 'both', 'teachers' => 4, 'start' => 'January',
            ]],
            'cctv_quote' => [...$base, 'kind' => 'cctv_quote', 'source_page' => '/services/cctv-surveillance/', 'message' => 'Four cameras and a gate.', 'details' => [
                'track' => 'installation', 'site_type' => 'estate', 'location' => 'Lagos',
            ]],
            'service_enquiry' => [...$base, 'kind' => 'service_enquiry', 'source_page' => '/services/networking/', 'message' => 'We need a campus network.', 'details' => [
                'service' => 'networking',
            ]],
            'project_enquiry' => [...$base, 'kind' => 'project_enquiry', 'source_page' => '/portfolio/hydroponics/', 'message' => 'Can you build one for our farm?', 'details' => [
                'project' => 'hydroponics',
            ]],
        ];
    }

    /** @return array<string, array{string}> */
    public static function kinds(): array
    {
        return array_map(fn (string $k): array => [$k], array_combine(array_keys(self::validLeads()), array_keys(self::validLeads())));
    }

    #[DataProvider('kinds')]
    public function test_each_kind_is_accepted_stored_and_announced(string $kind): void
    {
        $response = $this->postJson('/api/v1/leads', self::validLeads()[$kind])->assertCreated();

        $ref = $response->json('ref');
        $this->assertMatchesRegularExpression(Lead::REF_PATTERN, $ref);
        $response->assertExactJson(['ref' => $ref, 'kind' => $kind]);

        $lead = Lead::query()->where('ref', $ref)->sole();
        $this->assertSame($kind, $lead->kind);
        $this->assertSame('new', $lead->status);
        $this->assertSame('Ada Obi', $lead->name);
        $this->assertSame(self::validLeads()[$kind]['source_page'], $lead->source_page);
        $this->assertNotEmpty($lead->details);
        Mail::assertSent(LeadReceived::class, fn (LeadReceived $m): bool => $m->lead->is($lead) && $m->hasTo('info@okhubtech.com'));
    }

    public function test_the_reference_is_dated_and_unambiguous(): void
    {
        $this->travelTo(now()->setTimezone('Africa/Lagos')->setDate(2026, 12, 23)->setTime(10, 0));
        $ref = $this->postJson('/api/v1/leads', self::validLeads()['service_enquiry'])->json('ref');

        $this->assertStringStartsWith('OKH-261223-', $ref);
        $this->assertDoesNotMatchRegularExpression('/[01OIL]/', substr($ref, -4));
    }

    public function test_the_mail_lists_the_details_in_words(): void
    {
        $this->postJson('/api/v1/leads', self::validLeads()['school_proposal'])->assertCreated();

        Mail::assertSent(LeadReceived::class, function (LeadReceived $mail): bool {
            $text = $mail->render();
            $this->assertStringContainsString('School proposal from the website', $text);
            $this->assertStringContainsString('School name: Kingspark College', $text);
            $this->assertStringContainsString('What you want: Both', $text);
            $this->assertStringContainsString('https://wa.me/2348031234567', $text);
            $this->assertStringContainsString('[', $mail->envelope()->subject);

            return true;
        });
    }

    // ---------------------------------------------------------------- kit orders

    public function test_kit_prices_and_discount_are_computed_on_the_server(): void
    {
        $lead = $this->postJson('/api/v1/leads', [
            ...self::validLeads()['kit_order'],
            'details' => ['items' => [
                ['slug' => 'rover-m2', 'variant' => 'With an Arduino UNO', 'qty' => 3, 'price' => 1, 'unit_price' => 1],
                ['slug' => 'ignite-genesis', 'qty' => 2, 'line_total' => 1],
            ], 'total' => 5, 'pricing' => ['net' => 1]],
        ])->assertCreated();

        $details = Lead::query()->where('ref', $lead->json('ref'))->sole()->details;
        $this->assertSame([
            ['slug' => 'rover-m2', 'name' => 'Rover M2', 'variant' => 'With an Arduino UNO', 'qty' => 3, 'unit_price' => 68000, 'line_total' => 204000],
            ['slug' => 'ignite-genesis', 'name' => 'Ignite Genesis', 'qty' => 2, 'unit_price' => 65500, 'line_total' => 131000],
        ], $details['items']);
        // 5 kits: the 5% tier. 335,000 * 0.95 = 318,250.
        $this->assertEquals(['qty' => 5, 'gross' => 335000, 'rate' => 0.05, 'net' => 318250, 'saving' => 16750], $details['pricing']);
        $this->assertArrayNotHasKey('total', $details);
    }

    public function test_ten_kits_get_ten_percent_and_four_get_none(): void
    {
        $ten = $this->postJson('/api/v1/leads', [...self::validLeads()['kit_order'], 'details' => ['items' => [['slug' => 'sensorverse-22', 'qty' => 10]]]])->json('ref');
        $four = $this->postJson('/api/v1/leads', [...self::validLeads()['kit_order'], 'details' => ['items' => [['slug' => 'sensorverse-22', 'qty' => 4]]]])->json('ref');

        $this->assertEquals(['qty' => 10, 'gross' => 380000, 'rate' => 0.1, 'net' => 342000, 'saving' => 38000], Lead::query()->where('ref', $ten)->sole()->details['pricing']);
        $this->assertEquals(['qty' => 4, 'gross' => 152000, 'rate' => 0.0, 'net' => 152000, 'saving' => 0], Lead::query()->where('ref', $four)->sole()->details['pricing']);
    }

    public function test_prices_follow_the_admin_not_the_seed(): void
    {
        $entry = ContentEntry::query()->inCollection('kits')->where('key', 'picode-lab')->sole();
        app(ContentRepository::class)->save('kits', [...$entry->data, 'price' => 41000], $entry);

        $ref = $this->postJson('/api/v1/leads', [...self::validLeads()['kit_order'], 'details' => ['items' => [['slug' => 'picode-lab', 'qty' => 1]]]])->json('ref');

        $this->assertSame(41000, Lead::query()->where('ref', $ref)->sole()->details['items'][0]['unit_price']);
    }

    public function test_unknown_kit_variant_or_hidden_kit_is_refused(): void
    {
        $order = fn (array $item): array => [...self::validLeads()['kit_order'], 'details' => ['items' => [$item]]];

        $this->postJson('/api/v1/leads', $order(['slug' => 'flux-capacitor', 'qty' => 1]))
            ->assertUnprocessable()->assertJsonValidationErrors(['details.items.0.slug']);
        $this->postJson('/api/v1/leads', $order(['slug' => 'rover-m2', 'variant' => 'Gold plated', 'qty' => 1]))
            ->assertUnprocessable()->assertJsonValidationErrors(['details.items.0.variant']);
        $this->postJson('/api/v1/leads', $order(['slug' => 'ignite-genesis', 'variant' => 'With an Arduino UNO', 'qty' => 1]))
            ->assertUnprocessable()->assertJsonValidationErrors(['details.items.0.variant']);

        $entry = ContentEntry::query()->inCollection('kits')->where('key', 'picode-lab')->sole();
        app(ContentRepository::class)->setPublished($entry, false);
        $this->postJson('/api/v1/leads', $order(['slug' => 'picode-lab', 'qty' => 1]))
            ->assertUnprocessable()->assertJsonValidationErrors(['details.items.0.slug']);

        $this->assertSame(0, Lead::query()->count());
    }

    public function test_project_enquiries_follow_the_published_portfolio(): void
    {
        $about = fn (string $slug): array => [...self::validLeads()['project_enquiry'], 'details' => ['project' => $slug]];
        $entry = ContentEntry::query()->inCollection('portfolio')->where('key', 'hydroponics')->sole();
        $repo = app(ContentRepository::class);

        // a project added in the admin can be asked about straight away
        $repo->save('portfolio', [...$entry->data, 'slug' => 'water-meter', 'title' => 'Water meter']);
        $this->postJson('/api/v1/leads', $about('water-meter'))->assertCreated();

        // a hidden project cannot
        $repo->setPublished($entry, false);
        $this->postJson('/api/v1/leads', $about('hydroponics'))
            ->assertUnprocessable()->assertJsonValidationErrors(['details.project']);

        $this->assertSame(1, Lead::query()->count());
    }

    // ---------------------------------------------------------------- validation

    /** @return array<string, array{string, array<string, mixed>, list<string>}> */
    public static function invalidLeads(): array
    {
        return [
            'kit order without items' => ['kit_order', ['details' => ['items' => []]], ['details.items']],
            'kit order qty 0' => ['kit_order', ['details' => ['items' => [['slug' => 'rover-m2', 'qty' => 0]]]], ['details.items.0.qty']],
            'kit order qty 501' => ['kit_order', ['details' => ['items' => [['slug' => 'rover-m2', 'qty' => 501]]]], ['details.items.0.qty']],
            'kit order bad slug' => ['kit_order', ['details' => ['items' => [['slug' => 'Rover M2', 'qty' => 1]]]], ['details.items.0.slug']],
            'bootcamp without age or laptop' => ['bootcamp_application', ['details' => ['cohort' => '2027 cohort', 'applicant' => 'parent', 'schedule' => 'saturdays']], ['details.age', 'details.has_laptop']],
            'bootcamp unknown schedule' => ['bootcamp_application', ['details' => ['cohort' => '2027 cohort', 'applicant' => 'parent', 'age' => 12, 'schedule' => 'sundays', 'has_laptop' => true]], ['details.schedule']],
            'school without a count' => ['school_proposal', ['details' => ['school_name' => 'K', 'role' => 'Principal', 'location' => 'Ibadan', 'wants' => 'everything']], ['details.school_name', 'details.student_count', 'details.wants']],
            'cctv install without a site type' => ['cctv_quote', ['details' => ['track' => 'installation', 'location' => 'Lagos']], ['details.site_type']],
            'cctv unknown track' => ['cctv_quote', ['details' => ['track' => 'repairs', 'location' => 'Lagos']], ['details.track']],
            'service enquiry without a message' => ['service_enquiry', ['message' => null, 'details' => ['service' => 'networking']], ['message']],
            'service that is not a page' => ['service_enquiry', ['details' => ['service' => 'plumbing']], ['details.service']],
            'project that is not a page' => ['project_enquiry', ['details' => ['project' => 'time-machine']], ['details.project']],
            'missing name and phone' => ['service_enquiry', ['name' => '', 'phone' => null], ['name', 'phone']],
            'bad phone and email' => ['service_enquiry', ['phone' => 'call me', 'email' => 'not-an-email'], ['phone', 'email']],
            'source page not a path' => ['service_enquiry', ['source_page' => 'https://evil.example/'], ['source_page']],
        ];
    }

    /**
     * @param  array<string, mixed>  $patch
     * @param  list<string>  $fields
     */
    #[DataProvider('invalidLeads')]
    public function test_invalid_leads_are_refused_with_field_errors(string $kind, array $patch, array $fields): void
    {
        $response = $this->postJson('/api/v1/leads', [...self::validLeads()[$kind], ...$patch])
            ->assertUnprocessable()
            ->assertJsonValidationErrors($fields);
        $this->assertIsString($response->json('message'));
        $this->assertSame(0, Lead::query()->count());
        Mail::assertNothingSent();
    }

    public function test_training_quotes_need_no_site_type(): void
    {
        $this->postJson('/api/v1/leads', [
            ...self::validLeads()['cctv_quote'],
            'details' => ['track' => 'training', 'location' => 'Ibadan', 'people' => 6],
        ])->assertCreated();
    }

    public function test_an_unknown_kind_is_refused(): void
    {
        $this->postJson('/api/v1/leads', [...self::validLeads()['kit_order'], 'kind' => 'pizza'])
            ->assertUnprocessable()->assertJsonValidationErrors(['kind']);
        $this->postJson('/api/v1/leads', ['name' => 'Ada'])
            ->assertUnprocessable()->assertJsonValidationErrors(['kind']);
    }

    public function test_error_messages_use_the_field_titles(): void
    {
        $errors = $this->postJson('/api/v1/leads', [...self::validLeads()['school_proposal'], 'details' => ['school_name' => 'Kingspark']])->json('errors');
        $this->assertSame('Number of students is required.', $errors['details.student_count'][0]);
        $this->assertArrayNotHasKey('name', $errors);
        $this->postJson('/api/v1/leads', [...self::validLeads()['school_proposal'], 'phone' => 'call me'])
            ->assertJsonPath('errors.phone.0', 'The phone or WhatsApp number field format is invalid.');
    }

    public function test_fields_outside_the_contract_are_dropped(): void
    {
        $ref = $this->postJson('/api/v1/leads', [
            ...self::validLeads()['service_enquiry'],
            'status' => 'won',
            'handled_by' => 1,
            'details' => ['service' => 'networking', 'discount' => 0.5],
        ])->assertCreated()->json('ref');

        $lead = Lead::query()->where('ref', $ref)->sole();
        $this->assertSame('new', $lead->status);
        $this->assertNull($lead->handled_by);
        $this->assertSame(['service' => 'networking'], $lead->details);
    }

    // ---------------------------------------------------------------- abuse and failure

    public function test_honeypot_answers_like_a_lead_but_stores_and_sends_nothing(): void
    {
        $this->postJson('/api/v1/leads', [...self::validLeads()['cctv_quote'], 'website' => 'https://spam.example'])
            ->assertCreated()
            ->assertJsonStructure(['ref', 'kind']);

        $this->assertSame(0, Lead::query()->count());
        Mail::assertNothingSent();
    }

    public function test_ten_a_minute_then_throttled(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/v1/leads', self::validLeads()['service_enquiry'])->assertCreated();
        }
        $this->postJson('/api/v1/leads', self::validLeads()['service_enquiry'])->assertTooManyRequests();
        $this->assertSame(10, Lead::query()->count());
    }

    public function test_a_mail_failure_keeps_the_lead_and_the_201(): void
    {
        Mail::shouldReceive('to')->andThrow(new RuntimeException('SMTP said no'));
        Log::spy();

        $ref = $this->postJson('/api/v1/leads', self::validLeads()['kit_order'])->assertCreated()->json('ref');

        $this->assertTrue(Lead::query()->where('ref', $ref)->exists());
        Log::shouldHaveReceived('error')->with('lead.notify_failed', \Mockery::on(fn (array $ctx): bool => $ctx['ref'] === $ref));
    }

    public function test_leads_email_can_be_redirected_or_turned_off(): void
    {
        config(['okhub.leads_email' => 'sales@okhubtech.com']);
        $this->postJson('/api/v1/leads', self::validLeads()['project_enquiry'])->assertCreated();
        Mail::assertSent(LeadReceived::class, fn (LeadReceived $m): bool => $m->hasTo('sales@okhubtech.com'));

        config(['okhub.leads_email' => null]);
        $this->postJson('/api/v1/leads', self::validLeads()['project_enquiry'])->assertCreated();
        Mail::assertSentCount(1);
    }
}
