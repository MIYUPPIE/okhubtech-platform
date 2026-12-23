<?php

declare(strict_types=1);

namespace App\Filament\Resources\SiteContact\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\SiteContact\SiteContactResource;

final class ListSiteContact extends ListContent
{
    protected static string $resource = SiteContactResource::class;
}
