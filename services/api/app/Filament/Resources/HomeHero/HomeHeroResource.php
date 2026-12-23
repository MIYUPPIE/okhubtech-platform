<?php

declare(strict_types=1);

namespace App\Filament\Resources\HomeHero;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use App\Filament\Resources\HomeHero\Pages\CreateHomeHero;
use App\Filament\Resources\HomeHero\Pages\EditHomeHero;
use App\Filament\Resources\HomeHero\Pages\ListHomeHero;
use BackedEnum;
use Filament\Schemas\Components\Section;
use Filament\Support\Icons\Heroicon;

/**
 * The top of the home page: the optional line above the headline, the
 * headline, the summary and the two buttons beside WhatsApp.
 */
final class HomeHeroResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedHome;

    protected static ?int $navigationSort = 0;

    protected static ?string $slug = 'content/home-hero';

    public static function collection(): string
    {
        return 'home-hero';
    }

    public static function intro(): string
    {
        return 'The top of the home page. No "500+" style figures or impact claims without a source. Buttons must open a page on this site.';
    }

    public static function contentFields(): array
    {
        return [
            Fields::text('eyebrow', 'Line above the headline', required: false)
                ->helperText('Optional. Leave empty to show no line above the headline.')
                ->columnSpanFull(),
            Fields::text('headline', 'Headline')->minLength(10)->columnSpanFull(),
            Fields::paragraph('summary', 'Summary'),
            self::button('primary', 'Gold button'),
            self::button('secondary', 'Outline button'),
        ];
    }

    private static function button(string $name, string $label): Section
    {
        return Section::make($label)
            ->statePath($name)
            ->schema([
                Fields::text('label', 'Text')->minLength(2),
                Fields::text('href', 'Opens page')
                    ->regex('/^\//')
                    ->helperText('A path on this site, e.g. /contact or /bootcamp.'),
            ])
            ->columns(2)
            ->columnSpan(1);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListHomeHero::route('/'),
            'create' => CreateHomeHero::route('/create'),
            'edit' => EditHomeHero::route('/{record}/edit'),
        ];
    }
}
