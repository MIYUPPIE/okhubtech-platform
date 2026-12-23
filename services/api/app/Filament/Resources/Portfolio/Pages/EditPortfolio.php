<?php

declare(strict_types=1);

namespace App\Filament\Resources\Portfolio\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\Portfolio\PortfolioResource;

final class EditPortfolio extends EditContent
{
    protected static string $resource = PortfolioResource::class;
}
