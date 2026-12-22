<?php

declare(strict_types=1);

namespace App\Efc;

enum Cadre: string
{
    case Engineer = 'engineer';
    case Technologist = 'technologist';
    case Technician = 'technician';
    case Craftsman = 'craftsman';

    /** @return list<string> */
    public static function values(): array
    {
        return array_map(static fn (self $c): string => $c->value, self::cases());
    }

    public function label(): string
    {
        return (string) config("efc.cadres.{$this->value}.label", ucfirst($this->value));
    }
}
