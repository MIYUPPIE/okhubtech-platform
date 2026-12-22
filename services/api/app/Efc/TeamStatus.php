<?php

declare(strict_types=1);

namespace App\Efc;

enum TeamStatus: string
{
    /** Fewer than four members, or a member not yet verified or not signed the charter. */
    case Forming = 'forming';
    /** All four cadres, all verified, all signed, diverse enough. Competing. */
    case Confirmed = 'confirmed';
    /** Was not confirmed when the build phase started. Not competing. */
    case Incomplete = 'incomplete';
    case Withdrawn = 'withdrawn';
    case Disqualified = 'disqualified';

    /** @return list<string> */
    public static function values(): array
    {
        return array_map(static fn (self $s): string => $s->value, self::cases());
    }

    public function isActive(): bool
    {
        return $this === self::Forming || $this === self::Confirmed;
    }
}
