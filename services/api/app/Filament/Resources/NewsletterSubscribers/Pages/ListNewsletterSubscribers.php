<?php

declare(strict_types=1);

namespace App\Filament\Resources\NewsletterSubscribers\Pages;

use App\Filament\Resources\NewsletterSubscribers\NewsletterSubscriberResource;
use App\Models\NewsletterSubscriber;
use Filament\Actions\Action;
use Filament\Resources\Pages\ListRecords;
use Filament\Support\Icons\Heroicon;
use Symfony\Component\HttpFoundation\StreamedResponse;

final class ListNewsletterSubscribers extends ListRecords
{
    protected static string $resource = NewsletterSubscriberResource::class;

    protected function getHeaderActions(): array
    {
        return [
            // Streams straight to the browser: no queue worker on shared hosting.
            Action::make('export')
                ->label('Download active subscribers (CSV)')
                ->icon(Heroicon::OutlinedNewspaper)
                ->action(fn (): StreamedResponse => response()->streamDownload(function (): void {
                    $out = fopen('php://output', 'w');
                    fputcsv($out, ['email', 'source', 'subscribed_at']);
                    NewsletterSubscriber::query()->whereNull('unsubscribed_at')->orderBy('id')
                        ->each(fn (NewsletterSubscriber $s) => fputcsv($out, [$s->email, $s->source, $s->subscribed_at?->toIso8601String()]));
                    fclose($out);
                }, 'okhub-newsletter-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv'])),
        ];
    }
}
