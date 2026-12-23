<?php

declare(strict_types=1);

namespace App\Filament\Resources\ServicePages\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\ServicePages\ServicePageResource;

final class ListServicePage extends ListContent
{
    protected static string $resource = ServicePageResource::class;
}
