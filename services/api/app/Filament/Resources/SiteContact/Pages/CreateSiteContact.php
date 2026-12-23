<?php

declare(strict_types=1);

namespace App\Filament\Resources\SiteContact\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\SiteContact\SiteContactResource;

final class CreateSiteContact extends CreateContent
{
    protected static string $resource = SiteContactResource::class;
}
