<?php

declare(strict_types=1);

namespace App\Filament\Resources\BootcampPage\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\BootcampPage\BootcampPageResource;

final class CreateBootcampPage extends CreateContent
{
    protected static string $resource = BootcampPageResource::class;
}
