<?php

declare(strict_types=1);

namespace App\Filament\Resources\NewsletterSubscribers;

use App\Filament\Resources\NewsletterSubscribers\Pages\ListNewsletterSubscribers;
use App\Models\NewsletterSubscriber;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Resources\Resource;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use UnitEnum;

final class NewsletterSubscriberResource extends Resource
{
    protected static ?string $model = NewsletterSubscriber::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedNewspaper;

    protected static string|UnitEnum|null $navigationGroup = 'Inbox';

    protected static ?string $navigationLabel = 'Newsletter';

    protected static ?string $modelLabel = 'subscriber';

    protected static ?int $navigationSort = 2;

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('email')->searchable()->copyable(),
                TextColumn::make('source')->badge()->color('gray'),
                TextColumn::make('subscribed_at')->label('Subscribed')->date()->sortable(),
                TextColumn::make('unsubscribed_at')->label('Unsubscribed')->date()->placeholder('active'),
            ])
            ->defaultSort('subscribed_at', 'desc')
            ->filters([
                TernaryFilter::make('active')
                    ->queries(
                        true: fn (Builder $q) => $q->whereNull('unsubscribed_at'),
                        false: fn (Builder $q) => $q->whereNotNull('unsubscribed_at'),
                    )
                    ->default(true),
            ])
            ->recordActions([
                Action::make('unsubscribe')
                    ->requiresConfirmation()
                    ->color('danger')
                    ->visible(fn (NewsletterSubscriber $r): bool => $r->isActive())
                    ->action(fn (NewsletterSubscriber $r) => $r->update(['unsubscribed_at' => now()])),
            ]);
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getPages(): array
    {
        return [
            'index' => ListNewsletterSubscribers::route('/'),
        ];
    }
}
