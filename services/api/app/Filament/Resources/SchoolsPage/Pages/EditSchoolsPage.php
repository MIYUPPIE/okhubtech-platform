<?php

declare(strict_types=1);

namespace App\Filament\Resources\SchoolsPage\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\SchoolsPage\SchoolsPageResource;

final class EditSchoolsPage extends EditContent
{
    protected static string $resource = SchoolsPageResource::class;
}
