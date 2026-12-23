<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Content\ContentRegistry;
use App\Content\ContentRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Published site content, read by the Next.js build and by visitors' browsers.
 *
 * Responses carry a strong ETag built from each entry's revision, so a
 * browser that already has the latest copy gets a 304 and no body.
 */
final class PublicContentController
{
    public function __construct(
        private readonly ContentRegistry $registry,
        private readonly ContentRepository $content,
    ) {}

    /** Every collection and its current version: one request to see what changed. */
    public function index(Request $request): JsonResponse|Response
    {
        $collections = [];
        foreach ($this->registry->names() as $name) {
            $payload = $this->content->publicPayload($name);
            $collections[$name] = [
                'kind' => $payload['kind'],
                'version' => $payload['version'],
                'updatedAt' => $payload['updatedAt'],
            ];
        }

        return $this->respond($request, ['collections' => $collections]);
    }

    public function show(Request $request, string $collection): JsonResponse|Response
    {
        if (! $this->registry->has($collection)) {
            return response()->json(['message' => "Unknown content collection \"{$collection}\"."], 404);
        }

        return $this->respond($request, $this->content->publicPayload($collection));
    }

    /** @param array<string, mixed> $payload */
    private function respond(Request $request, array $payload): JsonResponse|Response
    {
        $etag = '"'.sha1(json_encode($payload, JSON_THROW_ON_ERROR)).'"';
        $headers = [
            'ETag' => $etag,
            // Fresh for a minute, then served stale for up to a day while the browser revalidates.
            'Cache-Control' => 'public, max-age=60, stale-while-revalidate=86400',
            'Vary' => 'Origin',
        ];
        $match = array_map('trim', explode(',', (string) $request->headers->get('If-None-Match')));
        if (in_array($etag, $match, true)) {
            return response()->noContent(304, $headers);
        }

        return response()->json($payload, 200, $headers);
    }
}
