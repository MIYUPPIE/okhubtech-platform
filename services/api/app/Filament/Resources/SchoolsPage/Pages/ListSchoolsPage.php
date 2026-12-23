<?php

declare(strict_types=1);

namespace App\Filament\Resources\SchoolsPage\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\SchoolsPage\SchoolsPageResource;

final class ListSchoolsPage extends ListContent
{
    protected static string $resource = SchoolsPageResource::class;
}
