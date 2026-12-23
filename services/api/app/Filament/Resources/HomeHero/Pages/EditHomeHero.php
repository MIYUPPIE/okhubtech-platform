<?php

declare(strict_types=1);

namespace App\Filament\Resources\HomeHero\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\HomeHero\HomeHeroResource;

final class EditHomeHero extends EditContent
{
    protected static string $resource = HomeHeroResource::class;
}
