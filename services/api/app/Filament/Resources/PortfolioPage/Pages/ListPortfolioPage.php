<?php

declare(strict_types=1);

namespace App\Filament\Resources\PortfolioPage\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\PortfolioPage\PortfolioPageResource;

final class ListPortfolioPage extends ListContent
{
    protected static string $resource = PortfolioPageResource::class;
}
