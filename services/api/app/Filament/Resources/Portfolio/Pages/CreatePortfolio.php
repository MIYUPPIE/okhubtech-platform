<?php

declare(strict_types=1);

namespace App\Filament\Resources\Portfolio\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\Portfolio\PortfolioResource;

final class CreatePortfolio extends CreateContent
{
    protected static string $resource = PortfolioResource::class;
}
