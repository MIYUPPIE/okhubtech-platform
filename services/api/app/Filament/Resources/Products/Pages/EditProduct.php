<?php

declare(strict_types=1);

namespace App\Filament\Resources\Products\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\Products\ProductResource;

final class EditProduct extends EditContent
{
    protected static string $resource = ProductResource::class;
}
