<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\Lead;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/** Tells the team an order or enquiry arrived. Reply-To is the visitor when they gave an email. */
final class LeadReceived extends Mailable
{
    public function __construct(public readonly Lead $lead) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            replyTo: $this->lead->email !== null ? [new Address($this->lead->email, $this->lead->name)] : [],
            subject: sprintf('[%s] %s: %s', $this->lead->ref, $this->lead->kindLabel(), $this->lead->name),
        );
    }

    public function content(): Content
    {
        return new Content(text: 'mail.lead', with: [
            'lead' => $this->lead,
            'adminUrl' => url('/admin/leads/'.$this->lead->id),
        ]);
    }
}
