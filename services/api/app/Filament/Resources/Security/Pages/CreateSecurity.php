<?php

declare(strict_types=1);

namespace App\Filament\Resources\Security\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\Security\SecurityResource;

final class CreateSecurity extends CreateContent
{
    protected static string $resource = SecurityResource::class;
}
