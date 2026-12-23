<?php

declare(strict_types=1);

namespace App\Filament\Resources\Kits\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\Kits\KitResource;

final class CreateKit extends CreateContent
{
    protected static string $resource = KitResource::class;
}
