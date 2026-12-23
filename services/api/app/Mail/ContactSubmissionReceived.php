<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\ContactSubmission;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/** Tells the team a message arrived. Reply-To is the sender, so replying just works. */
final class ContactSubmissionReceived extends Mailable
{
    public function __construct(public readonly ContactSubmission $submission) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            replyTo: [new Address($this->submission->email, $this->submission->name)],
            subject: sprintf('[%s] %s: %s', $this->submission->reference(), $this->submission->interest, $this->submission->name),
        );
    }

    public function content(): Content
    {
        return new Content(text: 'mail.contact-submission', with: [
            's' => $this->submission,
            'adminUrl' => url('/admin/contact-submissions/'.$this->submission->id),
        ]);
    }
}
