<?php

declare(strict_types=1);

namespace App\Filament\Resources\Kits\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\Kits\KitResource;

final class EditKit extends EditContent
{
    protected static string $resource = KitResource::class;
}
