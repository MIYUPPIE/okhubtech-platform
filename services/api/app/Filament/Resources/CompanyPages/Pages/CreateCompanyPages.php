<?php

declare(strict_types=1);

namespace App\Filament\Resources\CompanyPages\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\CompanyPages\CompanyPagesResource;

final class CreateCompanyPages extends CreateContent
{
    protected static string $resource = CompanyPagesResource::class;
}
