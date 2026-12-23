<?php

declare(strict_types=1);

namespace App\Filament\Resources\BootcampProjects\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\BootcampProjects\BootcampProjectResource;

final class ListBootcampProject extends ListContent
{
    protected static string $resource = BootcampProjectResource::class;
}
