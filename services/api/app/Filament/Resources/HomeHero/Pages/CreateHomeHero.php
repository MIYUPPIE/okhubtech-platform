<?php

declare(strict_types=1);

namespace App\Filament\Resources\HomeHero\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\HomeHero\HomeHeroResource;

final class CreateHomeHero extends CreateContent
{
    protected static string $resource = HomeHeroResource::class;
}
