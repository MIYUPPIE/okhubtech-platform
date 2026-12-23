<?php

declare(strict_types=1);

namespace App\Filament\Resources\Kits\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\Kits\KitResource;

final class ListKit extends ListContent
{
    protected static string $resource = KitResource::class;
}
