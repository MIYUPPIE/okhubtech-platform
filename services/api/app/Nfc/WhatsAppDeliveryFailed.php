<?php

declare(strict_types=1);

namespace App\Nfc;

use RuntimeException;

/** WhatsApp did not take the order. The message is safe to show the team: it never holds the token. */
final class WhatsAppDeliveryFailed extends RuntimeException {}
