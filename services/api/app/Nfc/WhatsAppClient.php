<?php

declare(strict_types=1);

namespace App\Nfc;

use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Throwable;

/**
 * The two WhatsApp Cloud API calls an NFC order needs: upload the PDF as
 * media, then send it as a document message with the caption.
 * Ported from the retired services/nfc-orders Worker.
 */
final class WhatsAppClient
{
    public function __construct(
        private readonly string $token,
        private readonly string $phoneNumberId,
        private readonly string $to,
        private readonly string $graphVersion = 'v21.0',
        private readonly int $timeout = 30,
    ) {}

    public static function fromConfig(): self
    {
        /** @var array{token?: string, phone_number_id?: string, to?: string, graph_version?: string, timeout?: int} $c */
        $c = (array) config('okhub.whatsapp', []);

        return new self(
            (string) ($c['token'] ?? ''),
            (string) ($c['phone_number_id'] ?? ''),
            (string) preg_replace('/\D+/', '', (string) ($c['to'] ?? '')),
            (string) ($c['graph_version'] ?? 'v21.0'),
            (int) ($c['timeout'] ?? 30),
        );
    }

    public function configured(): bool
    {
        return $this->token !== '' && $this->phoneNumberId !== '' && $this->to !== '';
    }

    public function graphBase(): string
    {
        return "https://graph.facebook.com/{$this->graphVersion}/{$this->phoneNumberId}";
    }

    /**
     * Upload, then send. Returns the WhatsApp message id.
     *
     * @throws WhatsAppDeliveryFailed
     */
    public function sendDocument(string $pdfBytes, string $uploadName, string $fileName, string $caption): string
    {
        if (! $this->configured()) {
            throw new WhatsAppDeliveryFailed('WhatsApp is not configured (WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ORDER_TO)');
        }

        $upload = $this->call('media upload', fn () => Http::withToken($this->token)
            ->timeout($this->timeout)
            ->acceptJson()
            ->attach('file', $pdfBytes, $uploadName, ['Content-Type' => 'application/pdf'])
            ->post($this->graphBase().'/media', [
                'messaging_product' => 'whatsapp',
                'type' => 'application/pdf',
            ]));
        $mediaId = $upload->json('id');
        if (! is_string($mediaId) || $mediaId === '') {
            throw new WhatsAppDeliveryFailed('media upload returned no id');
        }

        $sent = $this->call('message send', fn () => Http::withToken($this->token)
            ->timeout($this->timeout)
            ->acceptJson()
            ->asJson()
            ->post($this->graphBase().'/messages', [
                'messaging_product' => 'whatsapp',
                'to' => $this->to,
                'type' => 'document',
                'document' => ['id' => $mediaId, 'filename' => $fileName, 'caption' => $caption],
            ]));

        return (string) ($sent->json('messages.0.id') ?? '');
    }

    /** @param callable(): Response $request */
    private function call(string $step, callable $request): Response
    {
        try {
            $response = $request();
        } catch (Throwable $e) {
            throw new WhatsAppDeliveryFailed("{$step} failed: ".$this->scrub($e->getMessage()), 0, $e);
        }
        if (! $response->successful()) {
            // Graph explains refusals, e.g. "(#131047) Re-engagement message": the 24 hour rule.
            $why = $response->json('error.message');
            $detail = is_string($why) && $why !== '' ? ': '.$this->scrub($why) : '';
            throw new WhatsAppDeliveryFailed("{$step} {$response->status()}{$detail}");
        }

        return $response;
    }

    private function scrub(string $text): string
    {
        return mb_substr($this->token === '' ? $text : str_replace($this->token, '[token]', $text), 0, 400);
    }
}
