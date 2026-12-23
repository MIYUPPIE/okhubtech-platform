<?php

declare(strict_types=1);

namespace App\Filament\Resources\Portfolio\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\Portfolio\PortfolioResource;

final class ListPortfolio extends ListContent
{
    protected static string $resource = PortfolioResource::class;
}
