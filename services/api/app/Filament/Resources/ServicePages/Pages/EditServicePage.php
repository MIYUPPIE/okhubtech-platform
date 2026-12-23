<?php

declare(strict_types=1);

namespace App\Filament\Resources\ServicePages\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\ServicePages\ServicePageResource;

final class EditServicePage extends EditContent
{
    protected static string $resource = ServicePageResource::class;
}
