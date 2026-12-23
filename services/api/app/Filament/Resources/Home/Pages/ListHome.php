<?php

declare(strict_types=1);

namespace App\Filament\Resources\Home\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\Home\HomeResource;

final class ListHome extends ListContent
{
    protected static string $resource = HomeResource::class;
}
