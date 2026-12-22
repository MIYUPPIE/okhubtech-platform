<?php

declare(strict_types=1);

namespace App\Efc;

use App\Models\Efc\Activity;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

/**
 * Audit trail for every state change in a competition. Feeds the
 * organisers' stats endpoint and the application log.
 */
final class ActivityLog
{
    /** @param array<string, mixed> $meta */
    public static function record(int $editionId, string $actorType, ?int $actorId, string $action, ?Model $subject = null, array $meta = []): void
    {
        Activity::query()->create([
            'edition_id' => $editionId,
            'actor_type' => $actorType,
            'actor_id' => $actorId,
            'action' => $action,
            'subject_type' => $subject ? class_basename($subject) : null,
            'subject_id' => $subject?->getKey(),
            'meta' => $meta ?: null,
            'created_at' => now(),
        ]);

        Log::info("efc.{$action}", [
            'edition_id' => $editionId,
            'actor' => "{$actorType}:{$actorId}",
            'subject' => $subject ? class_basename($subject).':'.$subject->getKey() : null,
        ] + $meta);
    }
}
