<?php

declare(strict_types=1);

namespace App\Efc;

/**
 * Lifecycle of one edition. Organisers move it one step at a time.
 * "completed" is reached only by publishing results.
 */
enum EditionStatus: string
{
    case Draft = 'draft';
    case Registration = 'registration';
    case TeamFormation = 'team_formation';
    case Building = 'building';
    case Judging = 'judging';
    case Completed = 'completed';

    /** @return list<string> */
    public static function values(): array
    {
        return array_map(static fn (self $s): string => $s->value, self::cases());
    }

    public function canMoveTo(self $to): bool
    {
        return match ($this) {
            self::Draft => $to === self::Registration,
            self::Registration => in_array($to, [self::Draft, self::TeamFormation], true),
            self::TeamFormation => in_array($to, [self::Registration, self::Building], true),
            self::Building => $to === self::Judging,
            self::Judging, self::Completed => false,
        };
    }

    public function isPublic(): bool
    {
        return $this !== self::Draft;
    }
}
