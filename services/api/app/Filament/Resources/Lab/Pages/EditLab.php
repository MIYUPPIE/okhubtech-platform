<?php

declare(strict_types=1);

namespace App\Filament\Resources\Lab\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\Lab\LabResource;

final class EditLab extends EditContent
{
    protected static string $resource = LabResource::class;
}
