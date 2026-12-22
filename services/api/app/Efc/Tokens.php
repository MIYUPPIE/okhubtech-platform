<?php

declare(strict_types=1);

namespace App\Efc;

use Illuminate\Support\Str;

/**
 * Bearer tokens for participants and judges. Only the SHA-256 hash is
 * stored; the plain token is shown once, when it is issued.
 */
final class Tokens
{
    public static function issue(string $prefix): string
    {
        return $prefix.'_'.Str::random(48);
    }

    public static function hash(string $token): string
    {
        return hash('sha256', $token);
    }

    /** Short, unambiguous code people can read aloud: no 0/O, 1/I/L. */
    public static function code(int $length): string
    {
        $alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
        $out = '';
        for ($i = 0; $i < $length; $i++) {
            $out .= $alphabet[random_int(0, strlen($alphabet) - 1)];
        }

        return $out;
    }
}
