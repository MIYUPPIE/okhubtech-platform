<?php

namespace Tests\Feature\Admin;

use App\Filament\Resources\Leads\LeadResource;
use App\Filament\Resources\Leads\Pages\ListLeads;
use App\Filament\Resources\Leads\Pages\ViewLead;
use App\Filament\Widgets\SiteOverview;
use App\Models\Lead;
use App\Models\User;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Livewire\Livewire;
use Tests\Feature\Leads\LeadApiTest;
use Tests\TestCase;

/** Orders and enquiries in the admin: listed, filtered, viewed, moved through their statuses. */
final class LeadAdminTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->artisan('okhub:content-import')->assertSuccessful();
        Filament::setCurrentPanel(Filament::getPanel('admin'));
        Mail::fake();
    }

    /** Leads made through the real endpoint, so the admin is tested on what the site produces. */
    private function seedLeads(): void
    {
        foreach (LeadApiTest::validLeads() as $payload) {
            $this->postJson('/api/v1/leads', $payload)->assertCreated();
        }
    }

    public function test_editors_and_admins_see_the_list_and_others_do_not(): void
    {
        $this->seedLeads();
        $this->actingAs(User::factory()->editor()->create())->get('/admin/leads')->assertOk()->assertSee('Orders and enquiries');
        $this->actingAs(User::factory()->admin()->create())->get('/admin/leads')->assertOk();
        $this->actingAs(User::factory()->create())->get('/admin/leads')->assertForbidden();
    }

    public function test_the_list_shows_every_lead_and_filters_by_kind_and_status(): void
    {
        $this->seedLeads();
        $this->actingAs(User::factory()->editor()->create());
        $kit = Lead::query()->where('kind', 'kit_order')->sole();
        $others = Lead::query()->where('kind', '!=', 'kit_order')->get();

        Livewire::test(ListLeads::class)
            ->assertCanSeeTableRecords(Lead::all())
            ->assertSee($kit->ref)
            ->filterTable('kind', 'kit_order')
            ->assertCanSeeTableRecords([$kit])
            ->assertCanNotSeeTableRecords($others);

        $kit->update(['status' => 'won']);
        Livewire::test(ListLeads::class)
            ->filterTable('status', 'won')
            ->assertCanSeeTableRecords([$kit])
            ->assertCanNotSeeTableRecords($others);
    }

    public function test_the_badge_counts_new_leads(): void
    {
        $this->assertNull(LeadResource::getNavigationBadge());
        $this->seedLeads();
        $this->assertSame('6', LeadResource::getNavigationBadge());
        Lead::query()->first()->update(['status' => 'contacted']);
        $this->assertSame('5', LeadResource::getNavigationBadge());
    }

    public function test_the_view_page_shows_kit_lines_prices_and_details(): void
    {
        $this->seedLeads();
        $this->postJson('/api/v1/leads', [...LeadApiTest::validLeads()['kit_order'], 'details' => ['items' => [
            ['slug' => 'rover-m2', 'variant' => 'WiFi version', 'qty' => 5],
        ]]])->assertCreated();
        $this->actingAs(User::factory()->editor()->create());
        $kit = Lead::query()->where('kind', 'kit_order')->latest('id')->first();

        $this->get('/admin/leads/'.$kit->id)
            ->assertOk()
            ->assertSee($kit->ref)
            ->assertSee('Rover M2')
            ->assertSee('WiFi version')
            ->assertSee(Lead::naira(80000))
            ->assertSee('5 kits. Total '.Lead::naira(380000).' after a 5% school discount', false);

        $school = Lead::query()->where('kind', 'school_proposal')->sole();
        $this->get('/admin/leads/'.$school->id)
            ->assertOk()
            ->assertSee('School name')
            ->assertSee('Kingspark College')
            ->assertSee('What you want')
            ->assertSee('Number of students')
            ->assertSee('240');
    }

    public function test_changing_the_status_records_who_and_keeps_notes(): void
    {
        $this->seedLeads();
        $editor = User::factory()->editor()->create();
        $this->actingAs($editor);
        $lead = Lead::query()->where('kind', 'cctv_quote')->sole();

        Livewire::test(ViewLead::class, ['record' => $lead->getRouteKey()])
            ->callAction('update', ['status' => 'contacted', 'notes' => 'Called, survey on Friday.'])
            ->assertHasNoActionErrors();

        $lead->refresh();
        $this->assertSame('contacted', $lead->status);
        $this->assertSame('Called, survey on Friday.', $lead->notes);
        $this->assertSame($editor->id, $lead->handled_by);

        // Someone else closes it: they become the handler.
        $admin = User::factory()->admin()->create();
        $this->actingAs($admin);
        Livewire::test(ViewLead::class, ['record' => $lead->getRouteKey()])
            ->callAction('update', ['status' => 'won', 'notes' => 'Paid.']);
        $this->assertSame($admin->id, $lead->fresh()->handled_by);

        // Back to new clears it.
        LeadResource::setStatus($lead->fresh(), 'new');
        $this->assertNull($lead->fresh()->handled_by);
    }

    public function test_opening_a_lead_does_not_change_its_status(): void
    {
        $this->seedLeads();
        $this->actingAs(User::factory()->editor()->create());
        $lead = Lead::query()->first();
        Livewire::test(ViewLead::class, ['record' => $lead->getRouteKey()])->assertOk();
        $this->assertSame('new', $lead->fresh()->status);
    }

    public function test_the_whatsapp_action_opens_the_customers_number(): void
    {
        $this->seedLeads();
        $lead = Lead::query()->first();
        $this->assertStringStartsWith('https://wa.me/2348031234567?text=', (string) $lead->whatsappUrl());
        $this->assertStringContainsString(rawurlencode($lead->ref), (string) $lead->whatsappUrl());
        $this->assertNull((new Lead(['phone' => '12']))->whatsappUrl());
    }

    public function test_the_dashboard_counts_new_leads(): void
    {
        $this->seedLeads();
        $this->actingAs(User::factory()->editor()->create());
        Livewire::test(SiteOverview::class)->assertSee('New orders and enquiries')->assertSee('6 in the last 7 days');
    }
}
