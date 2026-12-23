<?php

declare(strict_types=1);

namespace App\Filament\Resources\NfcOrders;

use App\Filament\Resources\NfcOrders\Pages\ListNfcOrders;
use App\Filament\Resources\NfcOrders\Pages\ViewNfcOrder;
use App\Models\NfcOrder;
use App\Nfc\NfcOrderDelivery;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Infolists\Components\TextEntry;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Number;
use Symfony\Component\HttpFoundation\StreamedResponse;
use UnitEnum;

/**
 * NFC card orders from okhubtech.com/nfc: the order PDF (private disk, streamed
 * to signed-in staff only), WhatsApp delivery status, production status, notes.
 * Admins and editors, like Messages.
 */
final class NfcOrderResource extends Resource
{
    protected static ?string $model = NfcOrder::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCreditCard;

    protected static string|UnitEnum|null $navigationGroup = 'Inbox';

    protected static ?string $navigationLabel = 'NFC orders';

    protected static ?string $modelLabel = 'NFC order';

    protected static ?string $recordTitleAttribute = 'ref';

    protected static ?int $navigationSort = 2;

    /** Orders nobody has moved on yet, failed sends included. */
    public static function getNavigationBadge(): ?string
    {
        $open = NfcOrder::query()->whereIn('status', ['new', 'sent_to_whatsapp', 'whatsapp_failed'])->count();

        return $open > 0 ? (string) $open : null;
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return NfcOrder::query()->where('status', 'whatsapp_failed')->exists() ? 'danger' : 'warning';
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Section::make('Order')->columnSpan(2)->schema([
                TextEntry::make('caption')->label('Summary sent with the PDF')->prose()->columnSpanFull()
                    ->formatStateUsing(fn (string $state): string => nl2br(e($state)))->html(),
            ]),
            Section::make('Customer')->columnSpan(1)->schema([
                TextEntry::make('ref')->label('Reference')->copyable(),
                TextEntry::make('name'),
                TextEntry::make('phone')->placeholder('not given')->copyable()
                    ->url(fn (NfcOrder $r): ?string => $r->phone !== '' ? 'tel:'.$r->phone : null),
                TextEntry::make('pdf_size')->label('PDF')->formatStateUsing(fn (int $state): string => Number::fileSize($state)),
                TextEntry::make('created_at')->label('Received')->dateTime(),
            ]),
            Section::make('Handling')->columnSpanFull()->columns(3)->schema([
                TextEntry::make('status')->badge()
                    ->formatStateUsing(fn (string $state): string => NfcOrder::statusOptions()[$state] ?? $state)
                    ->color(fn (string $state): string => NfcOrder::statusColor($state)),
                TextEntry::make('whatsapp_sent_at')->label('On WhatsApp since')->dateTime()->placeholder('not sent'),
                TextEntry::make('whatsapp_message_id')->label('WhatsApp message id')->placeholder('none')->copyable(),
                TextEntry::make('whatsapp_error')->label('Last WhatsApp error')->placeholder('none')->columnSpanFull(),
                TextEntry::make('notes')->placeholder('no notes')->columnSpanFull(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('ref')->label('Reference')->searchable()->copyable()->weight('medium'),
                TextColumn::make('name')->searchable(),
                TextColumn::make('phone')->searchable()->placeholder('not given'),
                TextColumn::make('status')->badge()
                    ->formatStateUsing(fn (string $state): string => NfcOrder::statusOptions()[$state] ?? $state)
                    ->color(fn (string $state): string => NfcOrder::statusColor($state)),
                TextColumn::make('created_at')->label('Received')->since()->sortable(),
            ])
            ->defaultSort('created_at', 'desc')
            ->filters([
                SelectFilter::make('status')->options(NfcOrder::statusOptions()),
            ])
            ->recordActions([
                ViewAction::make(),
                self::downloadAction(),
                self::resendAction(),
            ]);
    }

    /** Streams the order PDF from the private disk. Only reachable inside the panel. */
    public static function downloadAction(): Action
    {
        return Action::make('downloadPdf')
            ->label('PDF')
            ->icon(Heroicon::OutlinedArrowDownTray)
            ->action(fn (NfcOrder $record): StreamedResponse => Storage::disk(NfcOrder::DISK)
                ->download($record->pdf_path, $record->pdfFileName(), ['Content-Type' => 'application/pdf']));
    }

    public static function resendAction(): Action
    {
        return Action::make('resend')
            ->label('Resend to WhatsApp')
            ->icon(Heroicon::OutlinedArrowPath)
            ->color('warning')
            ->visible(fn (NfcOrder $record): bool => $record->canResend())
            ->requiresConfirmation()
            ->action(function (NfcOrder $record): void {
                if ((new NfcOrderDelivery)->send($record)) {
                    Notification::make()->title("{$record->ref} sent to WhatsApp")->success()->send();
                } else {
                    Notification::make()->title('WhatsApp refused it again')->body($record->whatsapp_error)->danger()->send();
                }
            });
    }

    public static function updateAction(): Action
    {
        return Action::make('update')
            ->label('Update status')
            ->fillForm(fn (NfcOrder $record): array => ['status' => $record->status, 'notes' => $record->notes])
            ->schema([
                Select::make('status')->options(NfcOrder::statusOptions())->required(),
                Textarea::make('notes')->rows(4)->helperText('Private. Only the team sees this.'),
            ])
            ->action(fn (NfcOrder $record, array $data) => $record->update([
                'status' => $data['status'],
                'notes' => $data['notes'] ?? null,
            ]));
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getPages(): array
    {
        return [
            'index' => ListNfcOrders::route('/'),
            'view' => ViewNfcOrder::route('/{record}'),
        ];
    }
}
