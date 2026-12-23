<?php

declare(strict_types=1);

namespace App\Filament\Resources\Portfolio;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use App\Filament\Resources\Portfolio\Pages\CreatePortfolio;
use App\Filament\Resources\Portfolio\Pages\EditPortfolio;
use App\Filament\Resources\Portfolio\Pages\ListPortfolio;
use BackedEnum;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Support\Icons\Heroicon;

/**
 * One portfolio project: its card on /portfolio and its page at
 * /portfolio/{slug}, tab by tab in page order.
 *
 * Pictures are paths of files already on the website (public/), because the
 * site build checks each one exists and a missing file would ship a broken
 * image. The words shared by every project page live in "Portfolio index page".
 */
final class PortfolioResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    protected static ?int $navigationSort = 7;

    protected static ?string $slug = 'content/portfolio';

    public static function collection(): string
    {
        return 'portfolio';
    }

    public static function intro(): string
    {
        return 'Shown on /portfolio and each project page. No "500+" figures or impact claims without a source. Pictures must be files already on the website, e.g. /media/portfolio/hydroponics.webp. A new project gets its own page at the next site build; until then it opens in the quick view.';
    }

    public static function contentFields(): array
    {
        return [
            Tabs::make('Project')
                ->tabs([
                    Tab::make('Card')->schema([
                        Fields::key('slug'),
                        Fields::text('title', 'Title')->maxLength(60)->helperText('Card heading, page heading and browser tab title.'),
                        Fields::text('summary', 'Card summary')->minLength(20)->maxLength(200)->columnSpanFull(),
                        Fields::tags('tags', 'Tags', 1)->helperText('Short labels, up to five.'),
                        self::image('card', 'Card picture'),
                    ])->columns(2),
                    Tab::make('Page')->schema([
                        Fields::text('eyebrow', 'Line above the heading', required: false)
                            ->helperText('Optional. Leave empty to show the tags.')
                            ->columnSpanFull(),
                        Fields::paragraph('intro', 'Opening paragraph', rows: 4),
                        self::image('image', 'Picture beside the opening paragraph'),
                    ])->columns(2),
                    Tab::make('The build')->schema([
                        Fields::text('featuresTitle', 'Heading', required: false)
                            ->helperText('Optional. Leave empty for the shared heading ("How it works").')
                            ->columnSpanFull(),
                        Fields::lines('features', 'What it does or how it was built, one line each', 2),
                        Repeater::make('specs')
                            ->label('At a glance')
                            ->helperText('Hard facts: controller, sensors, languages. Optional.')
                            ->schema([
                                TextInput::make('label')->required()->minLength(2),
                                TextInput::make('value')->required()->minLength(2),
                            ])
                            ->columns(2)
                            ->reorderable()
                            ->defaultItems(0)
                            ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                            ->columnSpanFull(),
                        Fields::paragraph('impact', 'Result', required: false)
                            ->helperText('Optional. Only a result you can back up; no figures without a source.'),
                    ])->columns(2),
                    Tab::make('Build files')->schema([
                        Fields::text('artifactsHeading', 'Heading', required: false)->helperText('Required when there are build files.'),
                        Fields::text('artifactsNote', 'Hint beside the heading', required: false)->helperText('e.g. Click to enlarge'),
                        Repeater::make('artifacts')
                            ->label('Schematics, flowcharts and CAD')
                            ->helperText('A project with build files is listed under "With the build files" on /portfolio.')
                            ->schema([
                                self::path('src'),
                                TextInput::make('caption')->label('Caption under the tile')->required()->minLength(3),
                                TextInput::make('alt')->label('What the drawing shows, in full')->required()->minLength(10)->columnSpanFull(),
                            ])
                            ->columns(2)
                            ->reorderable()
                            ->collapsible()
                            ->defaultItems(0)
                            ->itemLabel(fn (array $state): ?string => $state['caption'] ?? null)
                            ->columnSpanFull(),
                    ])->columns(2),
                    Tab::make('Search')->schema([
                        Section::make()
                            ->statePath('seo')
                            ->schema([
                                Fields::paragraph('description', 'Description in search results', rows: 2)
                                    ->minLength(50)
                                    ->maxLength(160)
                                    ->helperText('50 to 160 characters. Takes effect on the next site build.'),
                                Fields::text('ogSlug', 'Share image')
                                    ->regex('/^[a-z0-9-]+$/')
                                    ->helperText('Name of a file in /media/og/ without ".png", e.g. portfolio.'),
                                Fields::text('ogAlt', 'Share image description')->minLength(5),
                            ])
                            ->columns(2),
                    ]),
                ])
                ->persistTabInQueryString()
                ->columnSpanFull(),
        ];
    }

    /** A picture: a path on the website, its description, and how it is framed. */
    private static function image(string $name, string $label): Section
    {
        return Section::make($label)
            ->statePath($name)
            ->schema([
                self::path('src'),
                Select::make('fit')
                    ->label('Framing')
                    ->options(['contain' => 'Whole, on white (a drawing or diagram)'])
                    ->placeholder('Cropped to fill (a photo)'),
                TextInput::make('alt')->label('What the picture shows')->required()->minLength(3)->columnSpanFull(),
            ])
            ->columns(2)
            ->columnSpanFull();
    }

    private static function path(string $name): TextInput
    {
        return TextInput::make($name)
            ->label('File on the website')
            ->required()
            ->regex('/^\/media\/[a-z0-9\/_.-]+\.(webp|png|jpg|jpeg)$/')
            ->helperText('e.g. /media/portfolio/hydroponics.webp');
    }

    public static function getPages(): array
    {
        return [
            'index' => ListPortfolio::route('/'),
            'create' => CreatePortfolio::route('/create'),
            'edit' => EditPortfolio::route('/{record}/edit'),
        ];
    }
}
