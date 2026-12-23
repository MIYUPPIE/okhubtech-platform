<?php

declare(strict_types=1);

namespace App\Filament\Resources\Security\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\Security\SecurityResource;

final class ListSecurity extends ListContent
{
    protected static string $resource = SecurityResource::class;
}
