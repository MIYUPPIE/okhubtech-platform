<?php

declare(strict_types=1);

namespace App\Filament\Resources\Lab\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\Lab\LabResource;

final class ListLab extends ListContent
{
    protected static string $resource = LabResource::class;
}
