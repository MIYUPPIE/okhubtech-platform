<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Mail\ContactSubmissionReceived;
use App\Models\ContactSubmission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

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
            // Honeypot: hidden from people, filled in by bots.
            'website' => ['nullable', 'string', 'max:200'],
        ]);

        $isSpam = filled($validated['website'] ?? null);
        unset($validated['website']);

        $submission = ContactSubmission::create([
            ...$validated,
            'source' => $validated['source'] ?? 'website',
            'status' => $isSpam ? 'spam' : 'new',
        ]);

        if (! $isSpam) {
            $this->notifyTeam($submission);
        }

        // A bot gets the same answer as a person, so the trap stays hidden.
        return response()->json([
            'success' => true,
            'reference' => $submission->reference(),
            'message' => 'Your message has been received. Our team will respond shortly.',
        ], 201);
    }

    /** The message is already saved; a mail failure must not lose it or fail the request. */
    private function notifyTeam(ContactSubmission $submission): void
    {
        $to = config('okhub.notify_email');
        if (blank($to)) {
            return;
        }
        try {
            Mail::to($to)->send(new ContactSubmissionReceived($submission));
            Log::info('contact.notified', ['reference' => $submission->reference()]);
        } catch (Throwable $e) {
            Log::error('contact.notify_failed', ['reference' => $submission->reference(), 'error' => $e->getMessage()]);
        }
    }
}
