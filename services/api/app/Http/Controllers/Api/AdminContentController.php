<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Models\SiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class AdminContentController
{
    public function show(string $key): JsonResponse
    {
        $content = SiteContent::query()->where('key', $key)->firstOrFail();

        return response()->json($content);
    }

    public function update(Request $request, string $key): JsonResponse
    {
        $validated = $request->validate([
            'payload' => ['required', 'array'],
            'published' => ['sometimes', 'boolean'],
        ]);

        $content = SiteContent::query()->updateOrCreate(
            ['key' => $key],
            [
                'payload' => $validated['payload'],
                'published' => $validated['published'] ?? true,
            ],
        );

        return response()->json($content);
    }
}
