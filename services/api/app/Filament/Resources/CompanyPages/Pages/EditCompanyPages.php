<?php

declare(strict_types=1);

namespace App\Filament\Resources\CompanyPages\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\CompanyPages\CompanyPagesResource;

final class EditCompanyPages extends EditContent
{
    protected static string $resource = CompanyPagesResource::class;
}
