<?php

declare(strict_types=1);

namespace App\Filament\Resources\StudioPage\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\StudioPage\StudioPageResource;

final class ListStudioPage extends ListContent
{
    protected static string $resource = StudioPageResource::class;
}
