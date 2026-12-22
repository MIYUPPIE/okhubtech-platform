<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Models\ContactSubmission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class ContactController
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'email:rfc', 'max:180'],
            'phone' => ['nullable', 'string', 'max:40'],
            'organization' => ['nullable', 'string', 'max:180'],
            'interest' => ['required', 'string', 'max:80'],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
            'source' => ['nullable', 'string', 'max:80'],
        ]);

        $submission = ContactSubmission::create([
            ...$validated,
            'status' => 'new',
        ]);

        return response()->json([
            'success' => true,
            'reference' => 'OKH-' . str_pad((string) $submission->id, 6, '0', STR_PAD_LEFT),
            'message' => 'Your message has been received. Our team will respond shortly.',
        ], 201);
    }
}
