<?php

declare(strict_types=1);

namespace App\Filament\Widgets;

use App\Models\ContactSubmission;
use App\Models\ContentEntry;
use App\Models\Lead;
use App\Models\NewsletterSubscriber;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

/** What needs attention, on the dashboard. */
final class SiteOverview extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        $new = ContactSubmission::query()->where('status', 'new')->count();
        $open = ContactSubmission::query()->where('status', 'open')->count();
        $newLeads = Lead::query()->where('status', 'new')->count();
        $weekLeads = Lead::query()->where('created_at', '>=', now()->subDays(7))->count();
        $subscribers = NewsletterSubscriber::query()->whereNull('unsubscribed_at')->count();
        $joined = NewsletterSubscriber::query()->whereNull('unsubscribed_at')->where('subscribed_at', '>=', now()->subDays(30))->count();
        $published = ContentEntry::query()->where('published', true)->count();
        $hidden = ContentEntry::query()->where('published', false)->count();

        return [
            Stat::make('New orders and enquiries', (string) $newLeads)
                ->description("{$weekLeads} in the last 7 days")
                ->color($newLeads > 0 ? 'warning' : 'success')
                ->url('/admin/leads'),
            Stat::make('New messages', (string) $new)
                ->description($open > 0 ? "{$open} open, not yet handled" : 'Nothing waiting on anyone')
                ->color($new > 0 ? 'warning' : 'success')
                ->url('/admin/contact-submissions'),
            Stat::make('Newsletter subscribers', (string) $subscribers)
                ->description("{$joined} joined in the last 30 days")
                ->url('/admin/newsletter-subscribers'),
            Stat::make('Content on the site', (string) $published)
                ->description($hidden > 0 ? "{$hidden} hidden" : 'Everything published'),
        ];
    }
}
