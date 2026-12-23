<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Models\NewsletterSubscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class NewsletterController
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email:rfc', 'max:180'],
            'source' => ['nullable', 'string', 'max:80'],
        ]);

        $subscriber = NewsletterSubscriber::query()->firstOrCreate(
            ['email' => strtolower(trim((string) $validated['email']))],
            [
                'source' => $validated['source'] ?? 'website-footer',
                'subscribed_at' => now(),
            ],
        );

        // Signing up again after unsubscribing is a fresh opt-in.
        if (! $subscriber->wasRecentlyCreated && ! $subscriber->isActive()) {
            $subscriber->update(['unsubscribed_at' => null, 'subscribed_at' => now()]);
            $subscriber->wasRecentlyCreated = true;
        }

        return response()->json([
            'success' => true,
            'message' => $subscriber->wasRecentlyCreated
                ? 'You are subscribed.'
                : 'You are already subscribed.',
        ], $subscriber->wasRecentlyCreated ? 201 : 200);
    }
}
