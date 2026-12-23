<?php

declare(strict_types=1);

namespace App\Filament\Resources\Lab\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\Lab\LabResource;

final class CreateLab extends CreateContent
{
    protected static string $resource = LabResource::class;
}
