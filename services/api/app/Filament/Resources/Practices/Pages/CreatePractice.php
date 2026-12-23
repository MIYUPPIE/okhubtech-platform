<?php

declare(strict_types=1);

namespace App\Filament\Resources\Practices\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\Practices\PracticeResource;

final class CreatePractice extends CreateContent
{
    protected static string $resource = PracticeResource::class;
}
