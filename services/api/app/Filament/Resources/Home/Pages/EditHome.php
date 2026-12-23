<?php

declare(strict_types=1);

namespace App\Filament\Resources\Home\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\Home\HomeResource;

final class EditHome extends EditContent
{
    protected static string $resource = HomeResource::class;
}
