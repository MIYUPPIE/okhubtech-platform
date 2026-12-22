<?php

declare(strict_types=1);

namespace App\Efc;

final class Institution
{
    /**
     * Comparable form of an institution name: "The Polytechnic, Ibadan."
     * and "the polytechnic ibadan" are the same institution.
     */
    public static function normalize(?string $name): string
    {
        $name = mb_strtolower(trim((string) $name));
        $name = (string) preg_replace('/[^\p{L}\p{N}]+/u', ' ', $name);
        $name = (string) preg_replace('/^the /', '', trim($name));

        return trim($name);
    }
}
