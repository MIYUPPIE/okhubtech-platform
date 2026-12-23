<?php

declare(strict_types=1);

namespace App\Filament\Resources\Leads;

use App\Filament\Resources\Leads\Pages\ListLeads;
use App\Filament\Resources\Leads\Pages\ViewLead;
use App\Leads\LeadContract;
use App\Models\Lead;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Infolists\Components\KeyValueEntry;
use Filament\Infolists\Components\RepeatableEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use UnitEnum;

/**
 * Orders and enquiries from the site: kit orders, bootcamp applications,
 * school proposals, CCTV quotes, service and project enquiries. Each one
 * was also sent on to WhatsApp quoting its reference.
 */
final class LeadResource extends Resource
{
    protected static ?string $model = Lead::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedShoppingBag;

    protected static string|UnitEnum|null $navigationGroup = 'Inbox';

    protected static ?string $navigationLabel = 'Orders and enquiries';

    protected static ?string $modelLabel = 'order or enquiry';

    protected static ?string $pluralModelLabel = 'orders and enquiries';

    protected static ?string $recordTitleAttribute = 'ref';

    protected static ?int $navigationSort = 0;

    public static function getNavigationBadge(): ?string
    {
        $new = Lead::query()->where('status', 'new')->count();

        return $new > 0 ? (string) $new : null;
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return 'warning';
    }

    /** @return array<string, string> */
    public static function kindOptions(): array
    {
        $contract = app(LeadContract::class);

        return collect($contract->kinds())->mapWithKeys(fn (string $k): array => [$k => $contract->kindLabel($k)])->all();
    }

    /** @return array<string, string> */
    public static function statusOptions(): array
    {
        return array_combine(Lead::STATUSES, array_map('ucfirst', Lead::STATUSES));
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Section::make(fn (Lead $r): string => $r->kindLabel())->columnSpan(2)->schema([
                KeyValueEntry::make('detail_rows')
                    ->hiddenLabel()
                    ->keyLabel('Field')
                    ->valueLabel('Answer')
                    ->state(fn (Lead $r): array => $r->detailRows())
                    ->visible(fn (Lead $r): bool => $r->detailRows() !== []),
                RepeatableEntry::make('details.items')
                    ->label('Kits')
                    ->table([
                        RepeatableEntry\TableColumn::make('Kit'),
                        RepeatableEntry\TableColumn::make('Option'),
                        RepeatableEntry\TableColumn::make('Qty'),
                        RepeatableEntry\TableColumn::make('Unit price'),
                        RepeatableEntry\TableColumn::make('Line total'),
                    ])
                    ->schema([
                        TextEntry::make('name'),
                        TextEntry::make('variant')->placeholder('Base kit'),
                        TextEntry::make('qty'),
                        TextEntry::make('unit_price')->formatStateUsing(fn ($state): string => Lead::naira((int) $state)),
                        TextEntry::make('line_total')->formatStateUsing(fn ($state): string => Lead::naira((int) $state)),
                    ])
                    ->visible(fn (Lead $r): bool => $r->kind === 'kit_order'),
                TextEntry::make('kit_total')
                    ->label('Total')
                    ->state(fn (Lead $r): ?string => $r->kitTotalLine())
                    ->helperText('Priced by the server from the published catalogue when the order came in.')
                    ->visible(fn (Lead $r): bool => $r->kind === 'kit_order'),
                TextEntry::make('message')->prose()->placeholder('no message')->columnSpanFull(),
            ]),
            Section::make('From')->columnSpan(1)->schema([
                TextEntry::make('ref')->label('Reference')->copyable(),
                TextEntry::make('name'),
                TextEntry::make('phone')->copyable()->url(fn (Lead $r): string => 'tel:'.$r->phone),
                TextEntry::make('email')->placeholder('not given')->url(fn (Lead $r): ?string => $r->email ? 'mailto:'.$r->email : null),
                TextEntry::make('source_page')->label('Page'),
                TextEntry::make('created_at')->label('Received')->dateTime(),
            ]),
            Section::make('Handling')->columnSpanFull()->columns(3)->schema([
                TextEntry::make('status')->badge()->color(fn (string $state): string => self::statusColor($state)),
                TextEntry::make('handler.name')->label('Handled by')->placeholder('nobody yet'),
                TextEntry::make('updated_at')->label('Last change')->since(),
                TextEntry::make('notes')->placeholder('no notes')->columnSpanFull(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('ref')->label('Reference')->searchable()->copyable()->fontFamily('mono'),
                TextColumn::make('kind')->badge()->color('gray')
                    ->formatStateUsing(fn (string $state): string => self::kindOptions()[$state] ?? $state),
                TextColumn::make('name')->searchable()->weight('medium')
                    ->description(fn (Lead $r): string => $r->phone),
                TextColumn::make('phone')->searchable()->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('status')->badge()->color(fn (string $state): string => self::statusColor($state)),
                TextColumn::make('created_at')->label('Received')->since()->sortable(),
            ])
            ->defaultSort('created_at', 'desc')
            ->filters([
                SelectFilter::make('kind')->options(self::kindOptions()),
                SelectFilter::make('status')->options(self::statusOptions()),
            ])
            ->recordActions([
                ViewAction::make(),
            ]);
    }

    /** Header actions for the view page. @return list<Action> */
    public static function handlingActions(): array
    {
        return [
            Action::make('whatsapp')
                ->label('WhatsApp them')
                ->icon(Heroicon::OutlinedChatBubbleLeftRight)
                ->url(fn (Lead $record): ?string => $record->whatsappUrl())
                ->visible(fn (Lead $record): bool => $record->whatsappUrl() !== null)
                ->openUrlInNewTab(),
            Action::make('update')
                ->label('Update status')
                ->fillForm(fn (Lead $record): array => ['status' => $record->status, 'notes' => $record->notes])
                ->schema([
                    Select::make('status')->options(self::statusOptions())->required(),
                    Textarea::make('notes')->rows(4)->helperText('Private. Only the team sees this.'),
                ])
                ->action(function (Lead $record, array $data): void {
                    $record->notes = $data['notes'] ?? null;
                    self::setStatus($record, $data['status']);
                }),
        ];
    }

    /** A status change records who made it; back to "new" clears it. */
    public static function setStatus(Lead $record, string $status): void
    {
        if ($status !== $record->status) {
            $record->handled_by = $status === 'new' ? null : auth()->id();
        }
        $record->status = $status;
        $record->save();
    }

    public static function statusColor(string $status): string
    {
        return match ($status) {
            'new' => 'warning',
            'contacted' => 'info',
            'won' => 'success',
            default => 'gray',
        };
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getPages(): array
    {
        return [
            'index' => ListLeads::route('/'),
            'view' => ViewLead::route('/{record}'),
        ];
    }
}
