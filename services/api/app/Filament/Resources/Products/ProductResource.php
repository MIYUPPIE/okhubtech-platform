<?php

declare(strict_types=1);

namespace App\Filament\Resources\Products;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use App\Filament\Resources\Products\Pages\CreateProduct;
use App\Filament\Resources\Products\Pages\EditProduct;
use App\Filament\Resources\Products\Pages\ListProduct;
use BackedEnum;
use Filament\Support\Icons\Heroicon;

final class ProductResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCube;

    protected static ?int $navigationSort = 1;

    protected static ?string $slug = 'content/products';

    public static function collection(): string
    {
        return 'products';
    }

    public static function intro(): string
    {
        return 'Shown on /products and each product page. New products get a full page at the next site build; until then they open in the quick view.';
    }

    public static function contentFields(): array
    {
        return [
            Fields::key('slug'),
            Fields::text('name', 'Name'),
            Fields::text('tagline', 'Tagline')->helperText('One line on the products index card.')->columnSpanFull(),
            Fields::text('sector', 'Sector')->helperText('Groups the products index, e.g. Commerce, Health.'),
            Fields::text('url', 'Public URL', false)
                ->url()
                ->startsWith('https://')
                ->helperText('Only a live site you have checked. No trailing slash.'),
            Fields::text('reel', 'Instagram reel code', false)->helperText('The code from an Instagram reel link that shows this working.'),
            Fields::lines('summary', 'Summary paragraphs', 2, 4),
            Fields::lines('highlights', 'Engineering highlights', 3),
            Fields::tags('stack', 'Stack', 2)->helperText('What it really depends on, read off its own manifest.'),
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListProduct::route('/'),
            'create' => CreateProduct::route('/create'),
            'edit' => EditProduct::route('/{record}/edit'),
        ];
    }
}
