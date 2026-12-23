<?php

declare(strict_types=1);

namespace App\Filament\Resources\CompanyPages\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\CompanyPages\CompanyPagesResource;

final class ListCompanyPages extends ListContent
{
    protected static string $resource = CompanyPagesResource::class;
}
