<?php

declare(strict_types=1);

namespace App\Filament\Content\Pages;

use Filament\Resources\Pages\CreateRecord;
use Illuminate\Database\Eloquent\Model;

abstract class CreateContent extends CreateRecord
{
    use SavesContent;

    protected function handleRecordCreation(array $data): Model
    {
        return $this->saveContent($data, null);
    }

    protected function getRedirectUrl(): string
    {
        return static::getResource()::getUrl('index');
    }
}
