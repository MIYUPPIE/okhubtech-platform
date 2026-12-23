<?php

declare(strict_types=1);

namespace App\Nfc;

use App\Models\NfcOrder;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

/**
 * Sends a stored NFC order to OKHub's WhatsApp and records the outcome on
 * the row. Used by the API on intake and by the admin's "Resend" action.
 */
final class NfcOrderDelivery
{
    /** Without a client, config('okhub.whatsapp') is read at send time. */
    public function __construct(private readonly ?WhatsAppClient $whatsapp = null) {}

    /** True when WhatsApp took it. Never throws: a failure is recorded on the order. */
    public function send(NfcOrder $order): bool
    {
        try {
            $pdf = Storage::disk(NfcOrder::DISK)->get($order->pdf_path);
            if ($pdf === null) {
                throw new WhatsAppDeliveryFailed('the stored PDF is missing');
            }
            $client = $this->whatsapp ?? WhatsAppClient::fromConfig();
            $messageId = $client->sendDocument($pdf, "{$order->ref}.pdf", $order->pdfFileName(), $order->caption);
        } catch (WhatsAppDeliveryFailed $e) {
            $order->forceFill([
                'status' => 'whatsapp_failed',
                'whatsapp_error' => mb_substr($e->getMessage(), 0, 500),
            ])->save();
            Log::error('nfc.whatsapp_failed', ['ref' => $order->ref, 'error' => $e->getMessage()]);

            return false;
        }

        $order->forceFill([
            'status' => 'sent_to_whatsapp',
            'whatsapp_message_id' => $messageId !== '' ? $messageId : null,
            'whatsapp_error' => null,
            'whatsapp_sent_at' => now(),
        ])->save();
        Log::info('nfc.whatsapp_sent', ['ref' => $order->ref, 'message_id' => $messageId]);

        return true;
    }
}
