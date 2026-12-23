<?php

declare(strict_types=1);

namespace App\Filament\Resources\ContactSubmissions\Pages;

use App\Filament\Resources\ContactSubmissions\ContactSubmissionResource;
use App\Models\ContactSubmission;
use Filament\Resources\Pages\ViewRecord;

final class ViewContactSubmission extends ViewRecord
{
    protected static string $resource = ContactSubmissionResource::class;

    /** Opening a new message moves it to "open" so two people do not both answer it. */
    public function mount(int|string $record): void
    {
        parent::mount($record);
        /** @var ContactSubmission $message */
        $message = $this->getRecord();
        if ($message->status === 'new') {
            ContactSubmissionResource::setStatus($message, 'open');
        }
    }

    protected function getHeaderActions(): array
    {
        return ContactSubmissionResource::handlingActions();
    }
}
