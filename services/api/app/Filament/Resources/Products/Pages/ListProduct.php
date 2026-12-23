<?php

declare(strict_types=1);

namespace App\Filament\Resources\Products\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\Products\ProductResource;

final class ListProduct extends ListContent
{
    protected static string $resource = ProductResource::class;
}
