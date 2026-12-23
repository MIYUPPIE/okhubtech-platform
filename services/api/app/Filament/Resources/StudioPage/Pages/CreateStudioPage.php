<?php

declare(strict_types=1);

namespace App\Filament\Resources\StudioPage\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\StudioPage\StudioPageResource;

final class CreateStudioPage extends CreateContent
{
    protected static string $resource = StudioPageResource::class;
}
