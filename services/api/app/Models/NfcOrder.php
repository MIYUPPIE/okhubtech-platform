<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;

/**
 * An NFC card order from okhubtech.com/nfc.
 *
 * @property int $id
 * @property string $ref NFC-YYMMDD-XXXX, issued by the site
 * @property string $name
 * @property string $phone
 * @property string $caption the WhatsApp caption the site wrote
 * @property string $pdf_path on the private "local" disk
 * @property int $pdf_size bytes
 * @property string $status one of STATUSES
 * @property string|null $whatsapp_message_id
 * @property string|null $whatsapp_error
 * @property CarbonImmutable|null $whatsapp_sent_at
 * @property string|null $notes
 */
final class NfcOrder extends Model
{
    /**
     * new: stored, WhatsApp not tried yet. sent_to_whatsapp: the PDF reached
     * OKHub's WhatsApp. whatsapp_failed: stored but WhatsApp refused or is
     * not configured; resend from the admin. The rest are set by the team.
     */
    public const STATUSES = ['new', 'sent_to_whatsapp', 'whatsapp_failed', 'in_production', 'delivered', 'cancelled'];

    /** A repeat of the same ref sends again only from these. */
    public const RESENDABLE = ['new', 'whatsapp_failed'];

    /** The private disk the PDFs live on. Never the public disk. */
    public const DISK = 'local';

    protected $fillable = [
        'ref',
        'name',
        'phone',
        'caption',
        'pdf_path',
        'pdf_size',
        'status',
        'whatsapp_message_id',
        'whatsapp_error',
        'whatsapp_sent_at',
        'notes',
    ];

    protected $hidden = ['pdf_path'];

    protected $casts = [
        'pdf_size' => 'integer',
        'created_at' => 'immutable_datetime',
        'updated_at' => 'immutable_datetime',
        'whatsapp_sent_at' => 'immutable_datetime',
    ];

    public function canResend(): bool
    {
        return in_array($this->status, self::RESENDABLE, true);
    }

    /** NFC-261113-AB2C-Ada-Obi.pdf: the same name the Worker used. */
    public function pdfFileName(): string
    {
        $slug = substr((string) preg_replace('/[^A-Za-z0-9]+/', '-', $this->name), 0, 30);

        return "{$this->ref}-{$slug}.pdf";
    }

    /** @return array<string, string> */
    public static function statusOptions(): array
    {
        return array_combine(self::STATUSES, array_map(
            fn (string $s): string => ucfirst(str_replace(['_', 'whatsapp'], [' ', 'WhatsApp'], $s)),
            self::STATUSES,
        ));
    }

    public static function statusColor(string $status): string
    {
        return match ($status) {
            'new' => 'warning',
            'sent_to_whatsapp' => 'info',
            'whatsapp_failed' => 'danger',
            'in_production' => 'primary',
            'delivered' => 'success',
            default => 'gray',
        };
    }
}
