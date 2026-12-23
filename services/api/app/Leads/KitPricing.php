<?php

declare(strict_types=1);

namespace App\Leads;

use App\Content\ContentRepository;

/**
 * Prices a kit order from the PUBLISHED kits catalogue, never from the
 * client. Mirrors lib/kits.ts on the site: unitPrice() (the base price, or
 * the named variant's price) and packTotal() (the school discount on the
 * whole order's kit count, rounded to the naira).
 *
 * The discount tiers live in config('okhub.kit_discount_tiers');
 * scripts/verify-leads.mjs fails the site build if they drift from
 * DISCOUNT_TIERS in lib/kits.ts.
 */
final class KitPricing
{
    public function __construct(private readonly ContentRepository $content) {}

    /** @return array<string, array<string, mixed>> published kits by slug */
    public function catalogue(): array
    {
        $kits = [];
        foreach ($this->content->publicPayload('kits')['items'] ?? [] as $kit) {
            $kits[$kit['slug']] = $kit;
        }

        return $kits;
    }

    /**
     * Problems with the requested lines, keyed like Laravel's errors.
     *
     * @param  list<array{slug: string, variant?: string, qty: int}>  $items
     * @return array<string, string>
     */
    public function problems(array $items): array
    {
        $kits = $this->catalogue();
        $problems = [];
        foreach ($items as $i => $item) {
            $kit = $kits[$item['slug']] ?? null;
            if ($kit === null) {
                $problems["details.items.{$i}.slug"] = 'We do not sell a kit called "'.$item['slug'].'".';

                continue;
            }
            $variant = $item['variant'] ?? null;
            if ($variant !== null && ! in_array($variant, array_column($kit['variants'] ?? [], 'label'), true)) {
                $problems["details.items.{$i}.variant"] = $kit['name'].' has no option "'.$variant.'".';
            }
        }

        return $problems;
    }

    /**
     * Lines with names and prices, and the order total. Call problems() first.
     *
     * @param  list<array{slug: string, variant?: string, qty: int}>  $items
     * @return array{items: list<array<string, mixed>>, pricing: array{qty: int, gross: int, rate: float, net: int, saving: int}}
     */
    public function price(array $items): array
    {
        $kits = $this->catalogue();
        $lines = [];
        foreach ($items as $item) {
            $kit = $kits[$item['slug']];
            $variant = $item['variant'] ?? null;
            $unit = (int) $kit['price'];
            if ($variant !== null) {
                foreach ($kit['variants'] ?? [] as $v) {
                    if ($v['label'] === $variant) {
                        $unit = (int) $v['price'];
                    }
                }
            }
            $qty = (int) $item['qty'];
            $lines[] = array_filter([
                'slug' => $kit['slug'],
                'name' => $kit['name'],
                'variant' => $variant,
                'qty' => $qty,
                'unit_price' => $unit,
                'line_total' => $unit * $qty,
            ], fn ($v) => $v !== null);
        }

        return ['items' => $lines, 'pricing' => self::total($lines)];
    }

    /**
     * Same arithmetic as packTotal() in lib/kits.ts.
     *
     * @param  list<array{qty: int, line_total: int}>  $lines
     * @return array{qty: int, gross: int, rate: float, net: int, saving: int}
     */
    public static function total(array $lines): array
    {
        $qty = array_sum(array_column($lines, 'qty'));
        $gross = array_sum(array_column($lines, 'line_total'));
        $rate = self::discountRate($qty);
        $net = (int) round($gross * (1 - $rate));

        return ['qty' => $qty, 'gross' => $gross, 'rate' => $rate, 'net' => $net, 'saving' => $gross - $net];
    }

    public static function discountRate(int $qty): float
    {
        foreach (config('okhub.kit_discount_tiers') as $tier) {
            if ($qty >= $tier['min_qty']) {
                return (float) $tier['rate'];
            }
        }

        return 0.0;
    }
}
