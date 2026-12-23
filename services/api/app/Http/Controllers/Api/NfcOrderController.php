<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Models\NfcOrder;
use App\Nfc\NfcOrderDelivery;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

/**
 * NFC order intake from okhubtech.com/nfc. Store first, then send to OKHub's
 * WhatsApp. Same contract as the retired services/nfc-orders Worker, so the
 * browser (lib/nfc-delivery.ts) only changed its URL:
 *
 *   POST multipart/form-data
 *     ref      NFC-YYMMDD-XXXX (unambiguous characters only)
 *     name     customer name, 2+ characters (kept to 100)
 *     phone    customer phone (kept to 30)
 *     caption  text sent with the document (kept to 1000, CRLF -> LF)
 *     website  honeypot, must be empty
 *     pdf      max 8 MB, must start with %PDF-
 *
 *   200 {ok:true}                stored and sent (or a known duplicate)
 *   400/413/415 {ok:false,error} bad request; nothing stored
 *   403 {ok:false,error:origin}  Origin not in CORS_ALLOWED_ORIGINS
 *   502 {ok:false,error:delivery} stored, but WhatsApp refused or is not
 *                                configured; the browser falls back to the
 *                                share sheet / wa.me and the admin can resend
 *
 * A repeat of a ref never makes a second row. It sends again only if the
 * first send did not go through.
 */
final class NfcOrderController
{
    public const MAX_PDF_BYTES = 8 * 1024 * 1024;

    public const MAX_CAPTION = 1000;

    public const REF = '/^NFC-\d{6}-[2-9A-HJ-NP-Z]{4}$/D';

    public function store(Request $request): JsonResponse
    {
        if (! $this->originAllowed($request->headers->get('origin'))) {
            return $this->reply(403, 'origin');
        }
        if ((int) $request->server('CONTENT_LENGTH', 0) > self::MAX_PDF_BYTES + 64 * 1024) {
            return $this->reply(413, 'too large');
        }

        // Bots fill every field. Say OK so they do not learn the trap; store and send nothing.
        if ((string) $request->input('website', '') !== '') {
            return response()->json(['ok' => true]);
        }

        $ref = (string) $request->input('ref', '');
        $name = mb_substr(trim((string) $request->input('name', '')), 0, 100);
        $phone = mb_substr(trim((string) $request->input('phone', '')), 0, 30);
        $caption = mb_substr(str_replace("\r\n", "\n", (string) $request->input('caption', '')), 0, self::MAX_CAPTION);
        $pdf = $request->file('pdf');

        if (preg_match(self::REF, $ref) !== 1) {
            return $this->reply(400, 'bad ref');
        }
        if (mb_strlen($name) < 2) {
            return $this->reply(400, 'bad name');
        }
        if (! $pdf instanceof UploadedFile) {
            return $this->reply(400, 'pdf missing');
        }
        if (in_array($pdf->getError(), [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $pdf->getSize() > self::MAX_PDF_BYTES) {
            return $this->reply(413, 'pdf too large');
        }
        if (! $pdf->isValid()) {
            return $this->reply(400, 'pdf missing');
        }
        $bytes = (string) file_get_contents($pdf->getRealPath());
        if (! str_starts_with($bytes, '%PDF-')) {
            return $this->reply(415, 'not a pdf');
        }

        $order = NfcOrder::query()->where('ref', $ref)->first() ?? $this->create($ref, $name, $phone, $caption, $bytes);

        if (! $order->wasRecentlyCreated && ! $order->canResend()) {
            Log::info('nfc.duplicate', ['ref' => $ref, 'status' => $order->status]);

            return response()->json(['ok' => true]);
        }

        if (! (new NfcOrderDelivery)->send($order)) {
            return $this->reply(502, 'delivery');
        }

        return response()->json(['ok' => true]);
    }

    private function create(string $ref, string $name, string $phone, string $caption, string $bytes): NfcOrder
    {
        $path = "nfc-orders/{$ref}.pdf";
        Storage::disk(NfcOrder::DISK)->put($path, $bytes);

        try {
            $order = NfcOrder::create([
                'ref' => $ref,
                'name' => $name,
                'phone' => $phone,
                'caption' => $caption,
                'pdf_path' => $path,
                'pdf_size' => strlen($bytes),
                'status' => 'new',
            ]);
        } catch (UniqueConstraintViolationException) {
            // Two requests for one ref at once: the other one stored it.
            return NfcOrder::query()->where('ref', $ref)->firstOrFail();
        }
        Log::info('nfc.stored', ['ref' => $ref, 'bytes' => strlen($bytes)]);

        return $order;
    }

    private function originAllowed(?string $origin): bool
    {
        if ($origin === null || $origin === '') {
            return false;
        }
        /** @var list<string> $allowed */
        $allowed = (array) config('cors.allowed_origins', []);

        return in_array('*', $allowed, true) || in_array($origin, $allowed, true);
    }

    private function reply(int $status, string $error): JsonResponse
    {
        return response()->json(['ok' => false, 'error' => $error], $status);
    }
}
