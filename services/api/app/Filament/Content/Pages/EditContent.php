<?php

declare(strict_types=1);

namespace App\Filament\Content\Pages;

use App\Content\ContentRepository;
use App\Content\InvalidContent;
use App\Models\ContentEntry;
use Filament\Actions\DeleteAction;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Database\Eloquent\Model;

abstract class EditContent extends EditRecord
{
    use SavesContent;

    protected function handleRecordUpdate(Model $record, array $data): Model
    {
        /** @var ContentEntry $record */
        return $this->saveContent($data, $record);
    }

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make()
                ->visible(fn (): bool => static::getResource()::canDelete($this->getRecord()))
                ->using(function (ContentEntry $record): bool {
                    try {
                        app(ContentRepository::class)->delete($record);
                    } catch (InvalidContent $e) {
                        Notification::make()->danger()->title(implode('; ', $e->problems))->send();

                        return false;
                    }

                    return true;
                }),
        ];
    }

    protected function getSavedNotificationTitle(): ?string
    {
        return 'Saved. The site shows it within a minute.';
    }
}
