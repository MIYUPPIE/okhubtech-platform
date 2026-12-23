<?php

declare(strict_types=1);

namespace App\Filament\Resources\SiteContact\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\SiteContact\SiteContactResource;

final class EditSiteContact extends EditContent
{
    protected static string $resource = SiteContactResource::class;
}
