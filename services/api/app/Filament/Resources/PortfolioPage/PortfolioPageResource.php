<?php

declare(strict_types=1);

namespace App\Filament\Resources\PortfolioPage;

use App\Content\ContentRegistry;
use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use App\Filament\Resources\PortfolioPage\Pages\CreatePortfolioPage;
use App\Filament\Resources\PortfolioPage\Pages\EditPortfolioPage;
use App\Filament\Resources\PortfolioPage\Pages\ListPortfolioPage;
use BackedEnum;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Support\Icons\Heroicon;

/**
 * The words of /portfolio around the project cards, and the labels every
 * project page shares. The projects themselves are under "Portfolio projects".
 */
final class PortfolioPageResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedSquares2x2;

    protected static ?int $navigationSort = 8;

    protected static ?string $slug = 'content/portfolio-page';

    public static function collection(): string
    {
        return 'portfolio-page';
    }

    public static function intro(): string
    {
        return 'The /portfolio page around the cards, and the labels on every project page. Never type a count: write {projects} and {withFiles}. Links must open a page on this site.';
    }

    public static function contentFields(): array
    {
        return [
            Tabs::make('Sections')
                ->tabs([
                    Tab::make('Top of the page')->schema([self::hero()]),
                    Tab::make('Card sections')->schema([self::sections()]),
                    Tab::make('Closing')->schema([self::cta()]),
                    Tab::make('Project pages')->schema([self::caseStudy()]),
                    Tab::make('Search')->schema([self::seo()]),
                ])
                ->persistTabInQueryString()
                ->columnSpanFull(),
        ];
    }

    private static function link(string $name, string $label): Section
    {
        return Section::make($label)
            ->statePath($name)
            ->schema([
                Fields::text('label', 'Text')->minLength(2),
                Fields::text('href', 'Opens page')->startsWith('/')->helperText('A path on this site, e.g. /contact'),
            ])
            ->columns(2)
            ->columnSpan(1);
    }

    private static function hero(): Group
    {
        $tokens = app(ContentRegistry::class)->tokens('portfolio-page');

        return Group::make([
            Fields::text('eyebrow', 'Line above the heading'),
            Fields::text('title', 'Heading'),
            Fields::paragraph('intro', 'Intro', rows: 2),
            self::link('primary', 'Gold button'),
            self::link('secondary', 'Outline button'),
            Fields::text('counts', 'Line under the buttons')
                ->minLength(10)
                ->helperText('Can use: {'.implode('}, {', $tokens).'}')
                ->columnSpanFull(),
        ])->statePath('hero')->columns(2);
    }

    private static function sections(): Group
    {
        return Group::make([
            Section::make('Projects with build files')
                ->statePath('buildFiles')
                ->schema([
                    Fields::text('eyebrow', 'Small line'),
                    Fields::text('title', 'Heading'),
                    Fields::paragraph('intro', 'Intro', rows: 2),
                ])
                ->columns(2),
            Section::make('The rest of the projects')
                ->statePath('more')
                ->schema([
                    Fields::text('eyebrow', 'Small line'),
                    Fields::text('title', 'Heading'),
                ])
                ->columns(2),
        ]);
    }

    private static function cta(): Group
    {
        return Group::make([
            Fields::text('title', 'Title'),
            Fields::paragraph('body', 'Body', rows: 2),
            self::link('primary', 'Gold button'),
            self::link('secondary', 'Outline button'),
        ])->statePath('cta')->columns(2);
    }

    private static function caseStudy(): Group
    {
        return Group::make([
            Fields::text('back', 'Link back to the list'),
            Fields::text('discuss', 'First button (opens /contact)'),
            Fields::text('seeAll', 'Second button (opens /portfolio)'),
            Fields::text('buildEyebrow', 'Small line above "How it works"'),
            Fields::text('featuresTitle', 'Heading above the numbered lines'),
            Fields::text('glance', 'Heading of the facts list'),
            Fields::text('impactEyebrow', 'Small line above the result'),
            Fields::text('impactTitle', 'Result heading'),
            Fields::text('moreEyebrow', 'Small line above more work'),
            Fields::text('moreTitle', 'More work heading'),
            Fields::text('moreButton', 'More work button'),
            Fields::text('cardCta', 'Link line on every card'),
            Fields::text('buildFilesBadge', 'Badge on cards with build files'),
        ])->statePath('caseStudy')->columns(2);
    }

    private static function seo(): Group
    {
        return Group::make([
            Fields::text('title', 'Title in the browser tab')->maxLength(60),
            Fields::paragraph('description', 'Description in search results', rows: 3)
                ->minLength(50)
                ->maxLength(160)
                ->helperText('50 to 160 characters. Takes effect on the next site build.'),
        ])->statePath('seo');
    }

    public static function getPages(): array
    {
        return [
            'index' => ListPortfolioPage::route('/'),
            'create' => CreatePortfolioPage::route('/create'),
            'edit' => EditPortfolioPage::route('/{record}/edit'),
        ];
    }
}
