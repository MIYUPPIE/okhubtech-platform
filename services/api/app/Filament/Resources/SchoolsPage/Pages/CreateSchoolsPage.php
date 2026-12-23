<?php

declare(strict_types=1);

namespace App\Filament\Resources\SchoolsPage\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\SchoolsPage\SchoolsPageResource;

final class CreateSchoolsPage extends CreateContent
{
    protected static string $resource = SchoolsPageResource::class;
}
