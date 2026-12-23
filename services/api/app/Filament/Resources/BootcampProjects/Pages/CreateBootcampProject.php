<?php

declare(strict_types=1);

namespace App\Filament\Resources\BootcampProjects\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\BootcampProjects\BootcampProjectResource;

final class CreateBootcampProject extends CreateContent
{
    protected static string $resource = BootcampProjectResource::class;
}
