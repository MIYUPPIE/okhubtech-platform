<?php

declare(strict_types=1);

namespace App\Filament\Resources\BootcampProjects\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\BootcampProjects\BootcampProjectResource;

final class EditBootcampProject extends EditContent
{
    protected static string $resource = BootcampProjectResource::class;
}
