<?php

declare(strict_types=1);

namespace App\Filament\Resources\Practices\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\Practices\PracticeResource;

final class ListPractice extends ListContent
{
    protected static string $resource = PracticeResource::class;
}
