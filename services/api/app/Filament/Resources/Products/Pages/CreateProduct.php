<?php

declare(strict_types=1);

namespace App\Filament\Resources\Products\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\Products\ProductResource;

final class CreateProduct extends CreateContent
{
    protected static string $resource = ProductResource::class;
}
