<?php

declare(strict_types=1);

namespace App\Filament\Resources\BootcampPage\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\BootcampPage\BootcampPageResource;

final class EditBootcampPage extends EditContent
{
    protected static string $resource = BootcampPageResource::class;
}
