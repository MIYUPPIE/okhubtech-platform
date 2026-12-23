<?php

declare(strict_types=1);

namespace App\Content;

use RuntimeException;

/** Content that failed the contract. Carries every problem, not just the first. */
final class InvalidContent extends RuntimeException
{
    /** @param list<string> $problems */
    public function __construct(public readonly string $collection, public readonly array $problems)
    {
        parent::__construct("{$collection}: ".implode('; ', $problems));
    }
}
