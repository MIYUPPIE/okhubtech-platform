<?php

declare(strict_types=1);

namespace App\Filament\Resources\StudioPage;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use App\Filament\Content\PageFields;
use App\Filament\Resources\StudioPage\Pages\CreateStudioPage;
use App\Filament\Resources\StudioPage\Pages\EditStudioPage;
use App\Filament\Resources\StudioPage\Pages\ListStudioPage;
use BackedEnum;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Support\Icons\Heroicon;

/**
 * The /studio page: the robotics and training floor. Footage and photos
 * come from the site's media library; numbers are counted by the site, the
 * form only picks what each one counts.
 */
final class StudioPageResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedFilm;

    protected static ?int $navigationSort = 10;

    protected static ?string $slug = 'content/studio';

    public const COUNTS = ['products' => 'Software products', 'portfolio' => 'Portfolio projects', 'kits' => 'Robotics kits', 'bootcamp' => 'Bootcamp builds'];

    public const LEVELS = ['primary' => 'Primary footage', 'secondary' => 'Secondary footage', 'bootcamp' => 'Bootcamp footage', 'training' => 'Training archive'];

    public const ICONS = [
        'globe' => 'Globe', 'chart' => 'Chart', 'brain' => 'Brain', 'layers' => 'Layers', 'bot' => 'Robot', 'plane' => 'Plane',
        'video' => 'Camera', 'zap' => 'Lightning', 'shield' => 'Shield', 'network' => 'Network', 'activity' => 'Activity',
    ];

    public static function collection(): string
    {
        return 'studio';
    }

    public static function intro(): string
    {
        return 'The /studio page. Numbers are counted by the site: pick what each one counts, never type the number. No "500+" figures, awards or impact claims. Links must open a page on this site. Changes show on the next site build.';
    }

    public static function contentFields(): array
    {
        return [
            Tabs::make('Sections')
                ->tabs([
                    Tab::make('Hero')->schema([self::hero()]),
                    Tab::make('Footage and build log')->schema([self::footage()]),
                    Tab::make('Bootcamp and numbers')->schema([self::bootcamp(), self::numbers()]),
                    Tab::make('Services')->schema([self::services()]),
                    Tab::make('Closing')->schema([self::cta()]),
                    Tab::make('Search')->schema([PageFields::seo()]),
                ])
                ->persistTabInQueryString()
                ->columnSpanFull(),
        ];
    }

    private static function stats(string $name, string $label, int $min): Repeater
    {
        return Repeater::make($name)
            ->label($label)
            ->helperText('The number is counted by the site; pick what it counts.')
            ->schema([
                Select::make('count')->label('Counts')->options(self::COUNTS)->required(),
                Fields::text('label', 'Label'),
            ])
            ->columns(2)
            ->minItems($min)
            ->maxItems(4)
            ->defaultItems(0)
            ->reorderable()
            ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
            ->columnSpanFull();
    }

    private static function hero(): Group
    {
        return Group::make([
            Fields::text('eyebrow', 'Line above the headline')->columnSpanFull(),
            Fields::lines('title', 'Headline, one line per box', 1, 1),
            Fields::paragraph('intro', 'Intro', rows: 2),
            PageFields::link('primary', 'Main button'),
            PageFields::link('secondary', 'Outline button'),
            Fields::text('clipLabel', 'Bold word before the main clip caption'),
            self::stats('stats', 'Numbers under the intro (optional)', 0),
        ])->statePath('hero')->columns(2);
    }

    private static function footage(): Group
    {
        return Group::make([
            Section::make('Showreel')
                ->statePath('showreel')
                ->schema([Fields::text('eyebrow', 'Small line'), Fields::text('title', 'Heading'), Fields::text('intro', 'Line under it')->columnSpanFull()])
                ->columns(2),
            Section::make('The floor, by level')
                ->statePath('levels')
                ->schema([
                    Fields::text('eyebrow', 'Small line'),
                    Fields::text('title', 'Heading'),
                    Fields::paragraph('intro', 'Intro', rows: 2)->helperText(PageFields::tokenHelp('studio')),
                    Repeater::make('items')
                        ->label('Levels (the clips under each come from the media library)')
                        ->schema([
                            Select::make('id')->label('Which')->options(self::LEVELS)->required()->disabled()->dehydrated(),
                            Fields::text('heading', 'Small line'),
                            Fields::text('title', 'Heading'),
                            Fields::text('blurb', 'One line'),
                        ])
                        ->columns(2)
                        ->addable(false)
                        ->deletable(false)
                        ->reorderable()
                        ->collapsible()
                        ->itemLabel(fn (array $state): ?string => $state['heading'] ?? null)
                        ->columnSpanFull(),
                ])
                ->columns(2),
            Section::make('Build log')
                ->statePath('buildLog')
                ->schema([Fields::text('eyebrow', 'Small line'), Fields::text('title', 'Heading'), Fields::paragraph('intro', 'Intro', rows: 2)])
                ->columns(2),
        ]);
    }

    private static function bootcamp(): Section
    {
        return Section::make('Current cohort (the name comes from the Bootcamp page)')
            ->statePath('bootcamp')
            ->schema([
                Fields::text('status', 'Line above the name'),
                Fields::text('intro', 'Line under the name')->helperText(PageFields::tokenHelp('studio')),
                Fields::text('buildsLabel', 'Builds button text'),
                Fields::text('youtubeLabel', 'YouTube button text'),
            ])
            ->columns(2);
    }

    private static function numbers(): Section
    {
        return Section::make('Numbers strip')
            ->statePath('numbers')
            ->schema([
                Fields::text('eyebrow', 'Small line'),
                self::stats('items', 'Numbers', 1),
                Fields::paragraph('note', 'Small print', rows: 2),
            ]);
    }

    private static function services(): Group
    {
        return Group::make([
            Fields::tags('kicker', 'Small line, in parts', 1),
            Fields::paragraph('title', 'Heading', rows: 2),
            Fields::paragraph('lead', 'Lead paragraph'),
            Fields::paragraph('body', 'Second paragraph'),
            Fields::tags('topics', 'Topic chips'),
            Section::make('Side card')
                ->statePath('card')
                ->schema([Fields::text('title', 'Heading'), Fields::paragraph('body', 'Text', rows: 2), Fields::tags('buttons', 'Button labels')])
                ->columnSpanFull(),
            Fields::text('photoKicker', 'Photo small line'),
            Fields::text('photoTitle', 'Photo caption'),
            Fields::text('researchEyebrow', 'Research small line')->columnSpanFull(),
            Repeater::make('research')
                ->label('Research themes')
                ->schema([Fields::text('title', 'Title'), Fields::text('detail', 'One line')])
                ->columns(2)
                ->reorderable()
                ->collapsible()
                ->defaultItems(0)
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
            Fields::text('catalogueEyebrow', 'Services small line'),
            Fields::text('catalogueTitle', 'Services heading'),
            Fields::paragraph('catalogueIntro', 'Services intro', rows: 2),
            PageFields::link('catalogueButton', 'Services button'),
            Fields::text('serviceLinkLabel', 'Link text on each service'),
            Repeater::make('catalogue')
                ->label('Services')
                ->schema([
                    Fields::text('title', 'Title'),
                    Select::make('icon')->label('Icon')->options(self::ICONS)->required(),
                    Fields::text('tagline', 'Tagline'),
                    Fields::text('href', 'Opens page')->startsWith('/'),
                    Fields::lines('highlights', 'Highlights', 1, 1),
                ])
                ->columns(2)
                ->minItems(1)
                ->reorderable()
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
        ])->statePath('services')->columns(2);
    }

    private static function cta(): Group
    {
        return Group::make([
            Fields::text('title', 'Heading')->columnSpanFull(),
            PageFields::link('primary', 'Main button'),
            PageFields::link('secondary', 'Outline button'),
        ])->statePath('cta')->columns(2);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListStudioPage::route('/'),
            'create' => CreateStudioPage::route('/create'),
            'edit' => EditStudioPage::route('/{record}/edit'),
        ];
    }
}
