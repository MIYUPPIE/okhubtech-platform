<?php

declare(strict_types=1);

namespace App\Filament\Content\RelationManagers;

use App\Content\ContentRepository;
use App\Content\InvalidContent;
use App\Models\ContentEntry;
use App\Models\ContentRevision;
use Filament\Actions\Action;
use Filament\Notifications\Notification;
use Filament\Resources\RelationManagers\RelationManager;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

/** Every saved version of an entry, newest first, each one restorable. */
final class RevisionsRelationManager extends RelationManager
{
    protected static string $relationship = 'revisions';

    protected static ?string $title = 'History';

    public function isReadOnly(): bool
    {
        return true;
    }

    public function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('revision')->label('Rev.'),
                TextColumn::make('note')->placeholder('edited'),
                IconColumn::make('published')->boolean(),
                TextColumn::make('user.name')->label('By')->placeholder('Seed import'),
                TextColumn::make('created_at')->label('When')->since(),
            ])
            ->defaultSort('revision', 'desc')
            ->recordActions([
                Action::make('restore')
                    ->icon(Heroicon::OutlinedArrowUturnLeft)
                    ->requiresConfirmation()
                    ->modalDescription('This saves the old version as a new revision. Nothing is lost.')
                    ->visible(fn (ContentRevision $record): bool => $record->revision !== $this->getOwnerRecord()->revision)
                    ->action(function (ContentRevision $record): void {
                        try {
                            app(ContentRepository::class)->restore($record, auth()->id());
                            Notification::make()->success()->title("Restored revision {$record->revision}")->send();
                            $this->redirect(request()->header('Referer') ?? '/admin');
                        } catch (InvalidContent $e) {
                            Notification::make()->danger()
                                ->title('That version no longer passes the rules')
                                ->body(implode("\n", $e->problems))
                                ->persistent()
                                ->send();
                        }
                    }),
            ]);
    }

    public static function canViewForRecord(\Illuminate\Database\Eloquent\Model $ownerRecord, string $pageClass): bool
    {
        return $ownerRecord instanceof ContentEntry;
    }
}
