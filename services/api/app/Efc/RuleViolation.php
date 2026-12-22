<?php

declare(strict_types=1);

namespace App\Efc;

use RuntimeException;

/**
 * A competition rule blocked the request. Rendered as HTTP 422 with a
 * stable machine-readable code so clients can react without parsing text.
 */
final class RuleViolation extends RuntimeException
{
    /** @param array<string, mixed> $context */
    public function __construct(
        public readonly string $rule,
        string $message,
        public readonly array $context = [],
        public readonly int $status = 422,
    ) {
        parent::__construct($message);
    }
}
