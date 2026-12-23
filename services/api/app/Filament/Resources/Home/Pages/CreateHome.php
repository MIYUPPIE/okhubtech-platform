<?php

declare(strict_types=1);

namespace App\Filament\Resources\Home\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\Home\HomeResource;

final class CreateHome extends CreateContent
{
    protected static string $resource = HomeResource::class;
}
