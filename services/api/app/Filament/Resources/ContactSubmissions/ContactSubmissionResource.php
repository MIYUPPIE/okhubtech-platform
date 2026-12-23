<?php

declare(strict_types=1);

namespace App\Filament\Resources\ContactSubmissions;

use App\Filament\Resources\ContactSubmissions\Pages\ListContactSubmissions;
use App\Filament\Resources\ContactSubmissions\Pages\ViewContactSubmission;
use App\Models\ContactSubmission;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\BulkAction;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Support\Collection;
use UnitEnum;

/** Messages from the website's contact form: read, assign a status, keep notes, reply by email. */
final class ContactSubmissionResource extends Resource
{
    protected static ?string $model = ContactSubmission::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedInbox;

    protected static string|UnitEnum|null $navigationGroup = 'Inbox';

    protected static ?string $navigationLabel = 'Messages';

    protected static ?string $modelLabel = 'message';

    protected static ?string $recordTitleAttribute = 'name';

    protected static ?int $navigationSort = 1;

    public static function getNavigationBadge(): ?string
    {
        $new = ContactSubmission::query()->where('status', 'new')->count();

        return $new > 0 ? (string) $new : null;
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return 'warning';
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Section::make('Message')->columnSpan(2)->schema([
                TextEntry::make('interest')->badge(),
                TextEntry::make('message')->prose()->columnSpanFull(),
            ]),
            Section::make('From')->columnSpan(1)->schema([
                TextEntry::make('reference')->state(fn (ContactSubmission $r): string => $r->reference())->copyable(),
                TextEntry::make('name'),
                TextEntry::make('email')->copyable()->url(fn (ContactSubmission $r): string => 'mailto:'.$r->email),
                TextEntry::make('phone')->placeholder('not given')->url(fn (ContactSubmission $r): ?string => $r->phone ? 'tel:'.$r->phone : null),
                TextEntry::make('organization')->placeholder('not given'),
                TextEntry::make('source'),
                TextEntry::make('created_at')->label('Received')->dateTime(),
            ]),
            Section::make('Handling')->columnSpanFull()->columns(3)->schema([
                TextEntry::make('status')->badge()->color(fn (string $state): string => self::statusColor($state)),
                TextEntry::make('handler.name')->label('Handled by')->placeholder('nobody yet'),
                TextEntry::make('handled_at')->dateTime()->placeholder('not yet'),
                TextEntry::make('notes')->placeholder('no notes')->columnSpanFull(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('created_at')->label('Received')->since()->sortable(),
                TextColumn::make('name')->searchable()->weight('medium')
                    ->description(fn (ContactSubmission $r): string => $r->email),
                TextColumn::make('interest')->badge()->color('gray')->searchable(),
                TextColumn::make('message')->limit(60)->searchable()->wrap(),
                TextColumn::make('status')->badge()->color(fn (string $state): string => self::statusColor($state)),
            ])
            ->defaultSort('created_at', 'desc')
            ->filters([
                SelectFilter::make('status')->options(array_combine(ContactSubmission::STATUSES, array_map('ucfirst', ContactSubmission::STATUSES)))
                    ->default('new'),
            ])
            ->recordActions([
                ViewAction::make(),
            ])
            ->toolbarActions([
                BulkAction::make('markHandled')
                    ->label('Mark handled')
                    ->icon(Heroicon::OutlinedInbox)
                    ->action(fn (Collection $records) => $records->each(fn (ContactSubmission $r) => self::setStatus($r, 'handled')))
                    ->deselectRecordsAfterCompletion(),
                BulkAction::make('markSpam')
                    ->label('Mark spam')
                    ->color('danger')
                    ->action(fn (Collection $records) => $records->each(fn (ContactSubmission $r) => self::setStatus($r, 'spam')))
                    ->deselectRecordsAfterCompletion(),
            ]);
    }

    /** Header actions for the view page. @return list<Action> */
    public static function handlingActions(): array
    {
        return [
            Action::make('reply')
                ->label('Reply by email')
                ->icon(Heroicon::OutlinedEnvelope)
                ->url(fn (ContactSubmission $record): string => 'mailto:'.$record->email.'?subject='.rawurlencode('Re: your message to OKHub ('.$record->reference().')'))
                ->openUrlInNewTab(),
            Action::make('update')
                ->label('Update status')
                ->fillForm(fn (ContactSubmission $record): array => ['status' => $record->status, 'notes' => $record->notes])
                ->schema([
                    Select::make('status')->options(array_combine(ContactSubmission::STATUSES, array_map('ucfirst', ContactSubmission::STATUSES)))->required(),
                    Textarea::make('notes')->rows(4)->helperText('Private. Only the team sees this.'),
                ])
                ->action(function (ContactSubmission $record, array $data): void {
                    $record->notes = $data['notes'] ?? null;
                    self::setStatus($record, $data['status']);
                }),
        ];
    }

    public static function setStatus(ContactSubmission $record, string $status): void
    {
        $record->status = $status;
        if (in_array($status, ['handled', 'spam'], true)) {
            $record->handled_at ??= now();
            $record->handled_by ??= auth()->id();
        } else {
            $record->handled_at = null;
            $record->handled_by = null;
        }
        $record->save();
    }

    public static function statusColor(string $status): string
    {
        return match ($status) {
            'new' => 'warning',
            'open' => 'info',
            'handled' => 'success',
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
            'index' => ListContactSubmissions::route('/'),
            'view' => ViewContactSubmission::route('/{record}'),
        ];
    }
}
