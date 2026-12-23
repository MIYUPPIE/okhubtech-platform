<?php

declare(strict_types=1);

namespace App\Models;

use App\Leads\LeadContract;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * An order or enquiry from the site, stored before the visitor continues on
 * WhatsApp. `details` holds the kind-specific fields from the lead contract;
 * for a kit order it holds the lines and the total priced by the server.
 *
 * @property int $id
 * @property string $ref
 * @property string $kind
 * @property string $status
 * @property string $name
 * @property string $phone
 * @property string|null $email
 * @property array<string, mixed> $details
 * @property string|null $message
 * @property string $source_page
 * @property int|null $handled_by
 * @property string|null $notes
 */
final class Lead extends Model
{
    /** new: nobody has replied. contacted: someone has. won / lost: how it ended. */
    public const STATUSES = ['new', 'contacted', 'won', 'lost'];

    /** No 0/O or 1/I/L, so a reference read out over the phone is never ambiguous. */
    public const REF_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

    /** OKH-261223-K4F9 */
    public const REF_PATTERN = '/^OKH-\d{6}-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}$/';

    protected $fillable = [
        'ref',
        'kind',
        'status',
        'name',
        'phone',
        'email',
        'details',
        'message',
        'source_page',
        'handled_by',
        'notes',
    ];

    protected $attributes = [
        'status' => 'new',
    ];

    protected function casts(): array
    {
        return [
            'details' => 'array',
            'created_at' => 'immutable_datetime',
            'updated_at' => 'immutable_datetime',
        ];
    }

    protected static function booted(): void
    {
        self::creating(function (self $lead): void {
            $lead->ref ??= self::newRef();
        });
    }

    /** A fresh, unused reference: OKH-YYMMDD-XXXX, dated in Lagos time. */
    public static function newRef(?Carbon $at = null): string
    {
        $date = ($at ?? now())->copy()->setTimezone('Africa/Lagos')->format('ymd');
        do {
            $code = '';
            for ($i = 0; $i < 4; $i++) {
                $code .= self::REF_ALPHABET[random_int(0, strlen(self::REF_ALPHABET) - 1)];
            }
            $ref = "OKH-{$date}-{$code}";
        } while (self::query()->where('ref', $ref)->exists());

        return $ref;
    }

    /** @return BelongsTo<User, $this> */
    public function handler(): BelongsTo
    {
        return $this->belongsTo(User::class, 'handled_by');
    }

    public function kindLabel(): string
    {
        return app(LeadContract::class)->kindLabel($this->kind);
    }

    /**
     * The details as label => value, for the email and the admin. Kit lines
     * and the total are left to kitLines() / kitPricing().
     *
     * @return array<string, string>
     */
    public function detailRows(): array
    {
        $contract = app(LeadContract::class);
        $rows = [];
        foreach ($this->details ?? [] as $field => $value) {
            if (in_array($field, ['items', 'pricing'], true) || $value === null || is_array($value)) {
                continue;
            }
            $rows[$contract->fieldTitle($this->kind, $field)] = $contract->valueLabel($this->kind, $field, $value);
        }

        return $rows;
    }

    /** "2 x Rover M2 (With an Arduino UNO) at N45,000 = N90,000" lines. @return list<string> */
    public function kitLines(): array
    {
        return array_map(
            fn (array $l): string => sprintf(
                '%d x %s%s at %s = %s',
                $l['qty'],
                $l['name'],
                isset($l['variant']) ? ' ('.$l['variant'].')' : '',
                self::naira($l['unit_price']),
                self::naira($l['line_total']),
            ),
            $this->details['items'] ?? [],
        );
    }

    /** "Total N171,000 after a 5% school discount (N9,000 off)", or null if not a kit order. */
    public function kitTotalLine(): ?string
    {
        $p = $this->details['pricing'] ?? null;
        if (! is_array($p)) {
            return null;
        }
        $kits = $p['qty'].' '.($p['qty'] === 1 ? 'kit' : 'kits');
        if ($p['rate'] > 0) {
            return sprintf('%s. Total %s after a %d%% school discount (%s off %s).', $kits, self::naira($p['net']), (int) round($p['rate'] * 100), self::naira($p['saving']), self::naira($p['gross']));
        }

        return sprintf('%s. Total %s.', $kits, self::naira($p['net']));
    }

    /** wa.me link to the customer's own number, Nigerian 0-prefixed numbers turned into +234. */
    public function whatsappUrl(): ?string
    {
        $digits = preg_replace('/\D/', '', $this->phone) ?? '';
        if (str_starts_with($digits, '0') && strlen($digits) === 11) {
            $digits = '234'.substr($digits, 1);
        }

        return strlen($digits) >= 8 ? 'https://wa.me/'.$digits.'?text='.rawurlencode("Hello {$this->name}, this is OKHub about your request {$this->ref}.") : null;
    }

    public static function naira(int|float $amount): string
    {
        return "\u{20A6}".number_format((float) $amount);
    }
}
