<?php

declare(strict_types=1);

namespace App\Filament\Resources\BootcampPage\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\BootcampPage\BootcampPageResource;

final class ListBootcampPage extends ListContent
{
    protected static string $resource = BootcampPageResource::class;
}
