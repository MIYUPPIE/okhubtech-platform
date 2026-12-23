<?php

declare(strict_types=1);

namespace App\Filament\Resources\ServicePages\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\ServicePages\ServicePageResource;

final class CreateServicePage extends CreateContent
{
    protected static string $resource = ServicePageResource::class;
}
