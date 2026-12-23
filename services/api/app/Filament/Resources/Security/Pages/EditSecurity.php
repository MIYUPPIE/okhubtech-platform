<?php

declare(strict_types=1);

namespace App\Filament\Resources\Security\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\Security\SecurityResource;

final class EditSecurity extends EditContent
{
    protected static string $resource = SecurityResource::class;
}
