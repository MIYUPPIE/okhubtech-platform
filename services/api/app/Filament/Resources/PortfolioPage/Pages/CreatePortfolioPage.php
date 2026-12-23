<?php

declare(strict_types=1);

namespace App\Filament\Resources\PortfolioPage\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\PortfolioPage\PortfolioPageResource;

final class CreatePortfolioPage extends CreateContent
{
    protected static string $resource = PortfolioPageResource::class;
}
