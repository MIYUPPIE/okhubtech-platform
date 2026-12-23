<?php

declare(strict_types=1);

namespace App\Filament\Resources\Practices\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\Practices\PracticeResource;

final class EditPractice extends EditContent
{
    protected static string $resource = PracticeResource::class;
}
