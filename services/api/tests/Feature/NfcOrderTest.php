<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\NfcOrderController;
use App\Models\NfcOrder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

/**
 * POST /api/v1/nfc-orders: the contract of the retired services/nfc-orders
 * Worker (its tests are ported case by case) plus storage and idempotency.
 */
final class NfcOrderTest extends TestCase
{
    use RefreshDatabase;

    private const ORIGIN = 'https://okhubtech.com';

    private const GRAPH = 'https://graph.facebook.com/v21.0/123';

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake(NfcOrder::DISK);
        config([
            'cors.allowed_origins' => ['https://okhubtech.com', 'https://www.okhubtech.com'],
            'okhub.whatsapp' => ['token' => 'tok-secret', 'phone_number_id' => '123', 'to' => '2349069958990', 'graph_version' => 'v21.0', 'timeout' => 5],
        ]);
    }

    private function pdf(int $padding = 100): UploadedFile
    {
        return UploadedFile::fake()->createWithContent('o.pdf', "%PDF-1.4\n".str_repeat("\0", $padding));
    }

    /** @param array<string, mixed> $over */
    private function order(array $over = [], ?string $origin = self::ORIGIN): TestResponse
    {
        $fields = array_merge([
            'ref' => 'NFC-261113-AB2C',
            'name' => 'Ada Obi',
            'phone' => '08031234567',
            'caption' => 'NEW NFC ORDER',
            'website' => '',
            'pdf' => $this->pdf(),
        ], $over);
        $fields = array_filter($fields, fn ($v) => $v !== null);

        return $this->post('/api/v1/nfc-orders', $fields, $origin === null ? [] : ['Origin' => $origin]);
    }

    private function fakeGraph(bool $uploadOk = true, bool $sendOk = true): void
    {
        Http::fake([
            self::GRAPH.'/media' => $uploadOk
                ? Http::response(['id' => 'MEDIA1'])
                : Http::response(['error' => ['message' => 'Invalid media']], 400),
            self::GRAPH.'/messages' => $sendOk
                ? Http::response(['messaging_product' => 'whatsapp', 'messages' => [['id' => 'wamid.ABC']]])
                : Http::response(['error' => ['message' => '(#131047) Re-engagement message']], 400),
        ]);
    }

    public function test_happy_path_stores_the_order_then_sends_the_pdf_as_a_document(): void
    {
        $this->fakeGraph();

        $res = $this->order();

        $res->assertOk()->assertExactJson(['ok' => true])
            ->assertHeader('Access-Control-Allow-Origin', self::ORIGIN);

        $order = NfcOrder::query()->sole();
        $this->assertSame('NFC-261113-AB2C', $order->ref);
        $this->assertSame('Ada Obi', $order->name);
        $this->assertSame('08031234567', $order->phone);
        $this->assertSame('sent_to_whatsapp', $order->status);
        $this->assertSame('wamid.ABC', $order->whatsapp_message_id);
        $this->assertNull($order->whatsapp_error);
        $this->assertNotNull($order->whatsapp_sent_at);
        $this->assertSame('nfc-orders/NFC-261113-AB2C.pdf', $order->pdf_path);
        Storage::disk(NfcOrder::DISK)->assertExists($order->pdf_path);
        $this->assertStringStartsWith('%PDF-', (string) Storage::disk(NfcOrder::DISK)->get($order->pdf_path));
        $this->assertSame(109, $order->pdf_size);

        Http::assertSentInOrder([
            fn (Request $r): bool => $r->url() === self::GRAPH.'/media'
                && $r->hasHeader('Authorization', 'Bearer tok-secret')
                && $r->isMultipart()
                && collect($r->data())->contains(fn (array $part): bool => $part['name'] === 'file' && $part['filename'] === 'NFC-261113-AB2C.pdf' && str_starts_with((string) $part['contents'], '%PDF-'))
                && collect($r->data())->contains(fn (array $part): bool => $part['name'] === 'messaging_product' && $part['contents'] === 'whatsapp'),
            fn (Request $r): bool => $r->url() === self::GRAPH.'/messages'
                && $r->hasHeader('Authorization', 'Bearer tok-secret')
                && $r['to'] === '2349069958990'
                && $r['type'] === 'document'
                && $r['document']['id'] === 'MEDIA1'
                && $r['document']['caption'] === 'NEW NFC ORDER'
                && $r['document']['filename'] === 'NFC-261113-AB2C-Ada-Obi.pdf',
        ]);
    }

    public function test_the_token_is_never_echoed_back(): void
    {
        $this->fakeGraph();
        $this->assertStringNotContainsString('tok-secret', $this->order()->getContent());
        $this->fakeGraph(uploadOk: false);
        $this->assertStringNotContainsString('tok-secret', $this->order(['ref' => 'NFC-261113-AB2D'])->getContent());
    }

    public function test_unknown_or_missing_origin_is_refused_and_nothing_is_stored_or_sent(): void
    {
        $this->fakeGraph();
        $this->order([], 'https://evil.example')->assertForbidden()->assertExactJson(['ok' => false, 'error' => 'origin']);
        $this->order([], null)->assertForbidden();
        $this->assertSame(0, NfcOrder::count());
        Http::assertNothingSent();
    }

    public function test_preflight_is_answered_for_allowed_origins_only(): void
    {
        $ok = $this->call('OPTIONS', '/api/v1/nfc-orders', [], [], [], [
            'HTTP_ORIGIN' => self::ORIGIN,
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
        ]);
        $ok->assertNoContent();
        $ok->assertHeader('Access-Control-Allow-Origin', self::ORIGIN);

        $bad = $this->call('OPTIONS', '/api/v1/nfc-orders', [], [], [], [
            'HTTP_ORIGIN' => 'https://evil.example',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
        ]);
        $bad->assertHeaderMissing('Access-Control-Allow-Origin');
    }

    public function test_get_is_rejected(): void
    {
        $this->getJson('/api/v1/nfc-orders', ['Origin' => self::ORIGIN])->assertStatus(405);
    }

    public function test_honeypot_reports_success_and_stores_and_sends_nothing(): void
    {
        $this->fakeGraph();
        $this->order(['website' => 'http://spam'])->assertOk()->assertExactJson(['ok' => true]);
        $this->assertSame(0, NfcOrder::count());
        Http::assertNothingSent();
    }

    public function test_rejects_bad_ref_short_name_missing_pdf_non_pdf_and_oversize_pdf(): void
    {
        $this->fakeGraph();
        $this->order(['ref' => '../etc'])->assertStatus(400)->assertExactJson(['ok' => false, 'error' => 'bad ref']);
        $this->order(['name' => 'A'])->assertStatus(400)->assertJsonPath('error', 'bad name');
        $this->order(['name' => '   A   '])->assertStatus(400);
        $this->order(['pdf' => null])->assertStatus(400)->assertJsonPath('error', 'pdf missing');
        $this->order(['pdf' => 'not a file'])->assertStatus(400)->assertJsonPath('error', 'pdf missing');
        $this->order(['pdf' => UploadedFile::fake()->createWithContent('x.pdf', '<html>')])
            ->assertStatus(415)->assertJsonPath('error', 'not a pdf');
        $big = UploadedFile::fake()->createWithContent('b.pdf', '%PDF-'.str_repeat('0', NfcOrderController::MAX_PDF_BYTES));
        $this->order(['pdf' => $big])->assertStatus(413)->assertJsonPath('error', 'pdf too large');

        $this->assertSame(0, NfcOrder::count());
        $this->assertSame([], Storage::disk(NfcOrder::DISK)->allFiles());
        Http::assertNothingSent();
    }

    public function test_a_request_body_over_the_limit_is_refused_before_parsing(): void
    {
        $this->fakeGraph();
        $res = $this->call('POST', '/api/v1/nfc-orders', [], [], [], [
            'HTTP_ORIGIN' => self::ORIGIN,
            'CONTENT_LENGTH' => (string) (NfcOrderController::MAX_PDF_BYTES + 64 * 1024 + 1),
        ]);
        $res->assertStatus(413);
        $this->assertSame(0, NfcOrder::count());
    }

    public function test_a_ref_with_letters_the_site_never_issues_is_refused(): void
    {
        $this->fakeGraph();
        foreach (['NFC-261113-AB0I', 'NFC-261113-ab2c', 'NFC-26111-AB2C', 'NFC-261113-AB2CD', 'NFC-261113-AB2C/../x'] as $ref) {
            $this->order(['ref' => $ref])->assertStatus(400);
        }
        $this->assertSame(0, NfcOrder::count());
        // A trailing newline must not slip past "$".
        $this->assertSame(0, preg_match(NfcOrderController::REF, "NFC-261113-AB2C\n"));
    }

    public function test_caption_is_capped_at_1000_and_crlf_is_normalised(): void
    {
        $this->fakeGraph();
        $this->order(['caption' => str_repeat('x', 5000)])->assertOk();
        Http::assertSent(fn (Request $r): bool => str_ends_with($r->url(), '/messages') && mb_strlen($r['document']['caption']) === 1000);
        $this->assertSame(1000, mb_strlen(NfcOrder::query()->sole()->caption));

        $this->order(['ref' => 'NFC-261113-AB2D', 'caption' => "a\r\nb"])->assertOk();
        $this->assertSame("a\nb", NfcOrder::query()->where('ref', 'NFC-261113-AB2D')->value('caption'));
        Http::assertSent(fn (Request $r): bool => str_ends_with($r->url(), '/messages') && $r['document']['caption'] === "a\nb");
    }

    public function test_long_name_and_phone_are_trimmed_to_their_columns(): void
    {
        $this->fakeGraph();
        $this->order(['name' => '  '.str_repeat('N', 300).'  ', 'phone' => str_repeat('9', 80)])->assertOk();
        $order = NfcOrder::query()->sole();
        $this->assertSame(100, mb_strlen($order->name));
        $this->assertSame(30, mb_strlen($order->phone));
    }

    public function test_whatsapp_upload_refusal_gives_502_and_the_order_is_kept_as_failed(): void
    {
        $this->fakeGraph(uploadOk: false);

        $this->order()->assertStatus(502)->assertExactJson(['ok' => false, 'error' => 'delivery'])
            ->assertHeader('Access-Control-Allow-Origin', self::ORIGIN);

        $order = NfcOrder::query()->sole();
        $this->assertSame('whatsapp_failed', $order->status);
        $this->assertSame('media upload 400: Invalid media', $order->whatsapp_error);
        Storage::disk(NfcOrder::DISK)->assertExists($order->pdf_path);
        Http::assertSentCount(1);
    }

    public function test_whatsapp_send_refusal_gives_502_and_records_why(): void
    {
        $this->fakeGraph(sendOk: false);

        $this->order()->assertStatus(502);

        $order = NfcOrder::query()->sole();
        $this->assertSame('whatsapp_failed', $order->status);
        $this->assertSame('message send 400: (#131047) Re-engagement message', $order->whatsapp_error);
        $this->assertNull($order->whatsapp_message_id);
    }

    public function test_whatsapp_unreachable_gives_502_and_the_order_is_kept(): void
    {
        Http::fake(fn () => throw new ConnectionException('cURL error 28: timed out'));

        $this->order()->assertStatus(502);
        $this->assertSame('whatsapp_failed', NfcOrder::query()->sole()->status);
        $this->assertStringContainsString('media upload failed', (string) NfcOrder::query()->sole()->whatsapp_error);
    }

    public function test_a_graph_error_that_quotes_the_token_is_scrubbed_before_it_is_stored(): void
    {
        Http::fake(['*' => Http::response(['error' => ['message' => 'Malformed access token tok-secret']], 401)]);

        $this->order()->assertStatus(502);
        $this->assertSame('media upload 401: Malformed access token [token]', NfcOrder::query()->sole()->whatsapp_error);
    }

    public function test_not_configured_gives_502_and_the_order_is_still_stored(): void
    {
        config(['okhub.whatsapp.token' => '']);
        Http::fake();

        $this->order()->assertStatus(502)->assertExactJson(['ok' => false, 'error' => 'delivery']);

        $order = NfcOrder::query()->sole();
        $this->assertSame('whatsapp_failed', $order->status);
        $this->assertStringContainsString('not configured', (string) $order->whatsapp_error);
        Storage::disk(NfcOrder::DISK)->assertExists($order->pdf_path);
        Http::assertNothingSent();
    }

    public function test_a_repeat_of_a_sent_ref_is_idempotent(): void
    {
        $this->fakeGraph();
        $this->order()->assertOk();
        $this->order(['name' => 'Someone Else'])->assertOk()->assertExactJson(['ok' => true]);

        $this->assertSame(1, NfcOrder::count());
        $this->assertSame('Ada Obi', NfcOrder::query()->sole()->name);
        Http::assertSentCount(2); // one upload + one message, from the first request only
    }

    public function test_a_repeat_of_a_failed_ref_resends_without_a_second_row(): void
    {
        Http::fake([
            self::GRAPH.'/media' => Http::sequence()->push(['id' => 'MEDIA1'])->push(['id' => 'MEDIA2']),
            self::GRAPH.'/messages' => Http::sequence()
                ->push(['error' => ['message' => '(#131047) Re-engagement message']], 400)
                ->push(['messages' => [['id' => 'wamid.ABC']]]),
        ]);
        $this->order()->assertStatus(502);
        $this->order()->assertOk();
        Http::assertSentCount(4);

        $order = NfcOrder::query()->sole();
        $this->assertSame('sent_to_whatsapp', $order->status);
        $this->assertSame('wamid.ABC', $order->whatsapp_message_id);
        $this->assertNull($order->whatsapp_error);
    }

    public function test_a_repeat_after_the_team_moved_the_order_on_does_not_send(): void
    {
        $this->fakeGraph(sendOk: false);
        $this->order()->assertStatus(502);
        NfcOrder::query()->sole()->update(['status' => 'in_production']);

        $this->order()->assertOk();
        Http::assertSentCount(2); // the first attempt's upload and message only
        $this->assertSame('in_production', NfcOrder::query()->sole()->status);
    }

    public function test_the_pdf_is_on_the_private_disk_and_never_in_json(): void
    {
        $this->fakeGraph();
        $this->order()->assertOk();
        $order = NfcOrder::query()->sole();
        $this->assertArrayNotHasKey('pdf_path', $order->toArray());
        $this->assertSame('local', NfcOrder::DISK);
        $this->assertStringStartsWith(storage_path('app/private'), (string) config('filesystems.disks.local.root'));
    }

    public function test_cors_allows_the_site_origins_to_post_multipart(): void
    {
        $cors = require base_path('config/cors.php');
        $this->assertContains('api/*', $cors['paths']);
        $this->assertTrue(in_array('*', $cors['allowed_methods'], true) || in_array('POST', $cors['allowed_methods'], true));
    }
}
