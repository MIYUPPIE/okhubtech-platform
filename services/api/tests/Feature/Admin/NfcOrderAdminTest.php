<?php

namespace Tests\Feature\Admin;

use App\Filament\Resources\NfcOrders\Pages\ListNfcOrders;
use App\Filament\Resources\NfcOrders\Pages\ViewNfcOrder;
use App\Models\NfcOrder;
use App\Models\User;
use Filament\Facades\Filament;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Livewire\Livewire;
use Tests\TestCase;

/** The NFC orders section of the admin: list, PDF download, resend, status. */
final class NfcOrderAdminTest extends TestCase
{
    use RefreshDatabase;

    private const PDF = "%PDF-1.4\nartwork";

    protected function setUp(): void
    {
        parent::setUp();
        Filament::setCurrentPanel(Filament::getPanel('admin'));
        Storage::fake(NfcOrder::DISK);
        config(['okhub.whatsapp' => ['token' => 'EAAG-test-access', 'phone_number_id' => '123', 'to' => '2349069958990', 'graph_version' => 'v21.0', 'timeout' => 5]]);
    }

    /** @param array<string, mixed> $over */
    private function order(array $over = []): NfcOrder
    {
        $ref = $over['ref'] ?? 'NFC-261113-AB2C';
        Storage::disk(NfcOrder::DISK)->put("nfc-orders/{$ref}.pdf", self::PDF);

        return NfcOrder::create(array_merge([
            'ref' => $ref,
            'name' => 'Ada Obi',
            'phone' => '08031234567',
            'caption' => "NEW NFC ORDER\nRef: {$ref}",
            'pdf_path' => "nfc-orders/{$ref}.pdf",
            'pdf_size' => strlen(self::PDF),
            'status' => 'sent_to_whatsapp',
        ], $over));
    }

    public function test_guests_and_accounts_without_a_role_cannot_see_orders(): void
    {
        $order = $this->order();
        $this->get('/admin/nfc-orders')->assertRedirect('/admin/login');
        $this->get("/admin/nfc-orders/{$order->id}")->assertRedirect('/admin/login');

        $this->actingAs(User::factory()->create());
        $this->get('/admin/nfc-orders')->assertForbidden();
        $this->get("/admin/nfc-orders/{$order->id}")->assertForbidden();
    }

    public function test_admins_and_editors_see_the_list_and_the_order(): void
    {
        $order = $this->order(['status' => 'whatsapp_failed', 'whatsapp_error' => 'message send 400: (#131047) Re-engagement message']);
        foreach ([User::factory()->admin()->create(), User::factory()->editor()->create()] as $user) {
            $this->actingAs($user);
            $this->get('/admin/nfc-orders')->assertOk()->assertSee('NFC-261113-AB2C')->assertSee('Ada Obi');
            $this->get("/admin/nfc-orders/{$order->id}")->assertOk()->assertSee('Re-engagement message');
        }
    }

    public function test_the_pdf_is_not_reachable_from_a_public_url(): void
    {
        $order = $this->order();
        // The local disk only serves signed URLs, and nothing here signs one.
        foreach (['/storage/'.$order->pdf_path, '/storage/app/private/'.$order->pdf_path, '/'.$order->pdf_path] as $url) {
            $res = $this->get($url);
            $this->assertContains($res->getStatusCode(), [403, 404], $url);
            $this->assertStringNotContainsString('%PDF-', (string) $res->getContent());
        }
    }

    public function test_the_status_filter_and_list_show_the_right_orders(): void
    {
        $this->actingAs(User::factory()->editor()->create());
        $failed = $this->order(['ref' => 'NFC-261113-FA11', 'status' => 'whatsapp_failed']);
        $sent = $this->order(['ref' => 'NFC-261113-5E2T', 'status' => 'sent_to_whatsapp']);

        Livewire::test(ListNfcOrders::class)
            ->assertCanSeeTableRecords([$failed, $sent])
            ->filterTable('status', 'whatsapp_failed')
            ->assertCanSeeTableRecords([$failed])
            ->assertCanNotSeeTableRecords([$sent]);
    }

    public function test_staff_download_the_pdf_from_the_private_disk(): void
    {
        $this->actingAs(User::factory()->editor()->create());
        $order = $this->order();

        Livewire::test(ListNfcOrders::class)
            ->callTableAction('downloadPdf', $order)
            ->assertFileDownloaded('NFC-261113-AB2C-Ada-Obi.pdf', self::PDF);

        Livewire::test(ViewNfcOrder::class, ['record' => $order->getRouteKey()])
            ->callAction('downloadPdf')
            ->assertFileDownloaded('NFC-261113-AB2C-Ada-Obi.pdf');
    }

    public function test_resend_is_offered_only_for_unsent_orders_and_records_the_result(): void
    {
        $this->actingAs(User::factory()->editor()->create());
        $sent = $this->order(['ref' => 'NFC-261113-5E2T']);
        $failed = $this->order(['status' => 'whatsapp_failed', 'whatsapp_error' => 'not configured']);
        Http::fake([
            'graph.facebook.com/v21.0/123/media' => Http::response(['id' => 'MEDIA1']),
            'graph.facebook.com/v21.0/123/messages' => Http::response(['messages' => [['id' => 'wamid.RESENT']]]),
        ]);

        Livewire::test(ListNfcOrders::class)
            ->assertTableActionHidden('resend', $sent)
            ->assertTableActionVisible('resend', $failed)
            ->callTableAction('resend', $failed)
            ->assertNotified();

        $failed->refresh();
        $this->assertSame('sent_to_whatsapp', $failed->status);
        $this->assertSame('wamid.RESENT', $failed->whatsapp_message_id);
        $this->assertNull($failed->whatsapp_error);
        Http::assertSent(fn ($r): bool => str_ends_with($r->url(), '/messages') && $r['document']['filename'] === 'NFC-261113-AB2C-Ada-Obi.pdf');
    }

    public function test_a_resend_that_fails_again_stays_failed_with_the_new_reason(): void
    {
        $this->actingAs(User::factory()->editor()->create());
        $failed = $this->order(['status' => 'whatsapp_failed', 'whatsapp_error' => 'old']);
        Http::fake(['*' => Http::response(['error' => ['message' => 'Invalid OAuth access token']], 401)]);

        Livewire::test(ViewNfcOrder::class, ['record' => $failed->getRouteKey()])
            ->callAction('resend')
            ->assertNotified('WhatsApp refused it again');

        $failed->refresh();
        $this->assertSame('whatsapp_failed', $failed->status);
        $this->assertSame('media upload 401: Invalid OAuth access token', $failed->whatsapp_error);
    }

    public function test_staff_update_status_and_notes(): void
    {
        $this->actingAs(User::factory()->editor()->create());
        $order = $this->order();

        Livewire::test(ViewNfcOrder::class, ['record' => $order->getRouteKey()])
            ->callAction('update', ['status' => 'in_production', 'notes' => 'Paid by transfer'])
            ->assertHasNoActionErrors();

        $order->refresh();
        $this->assertSame('in_production', $order->status);
        $this->assertSame('Paid by transfer', $order->notes);

        Livewire::test(ViewNfcOrder::class, ['record' => $order->getRouteKey()])
            ->callAction('update', ['status' => 'shipped-to-mars'])
            ->assertHasActionErrors(['status']);
    }

    public function test_orders_cannot_be_created_in_the_admin(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $this->get('/admin/nfc-orders/create')->assertNotFound();
    }
}
