<?php

declare(strict_types=1);

namespace App\Filament\Resources\Home;

use App\Content\ContentRegistry;
use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use App\Filament\Resources\Home\Pages\CreateHome;
use App\Filament\Resources\Home\Pages\EditHome;
use App\Filament\Resources\Home\Pages\ListHome;
use BackedEnum;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Support\Icons\Heroicon;

/**
 * The whole home page, one tab per section, in page order.
 *
 * Prices and counts are never typed: copy uses {tokens} such as {kitFrom},
 * which the site fills from its catalogue. The list of tokens comes from the
 * content contract (rules.json), generated from lib/home.ts.
 */
final class HomeResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedHome;

    protected static ?int $navigationSort = 0;

    protected static ?string $slug = 'content/home';

    public static function collection(): string
    {
        return 'home';
    }

    public static function intro(): string
    {
        return 'Every section of the home page. Never type a price or a count: write {kitFrom}, {nfcFrom} and the other values listed under each box, and the site fills them in from the catalogue. No "500+" figures or impact claims without a source. Links must open a page on this site.';
    }

    public static function contentFields(): array
    {
        return [
            Tabs::make('Sections')
                ->tabs([
                    Tab::make('Hero')->schema([self::hero()]),
                    Tab::make('Who it is for')->schema([self::audiences()]),
                    Tab::make('CCTV band')->schema([self::security()]),
                    Tab::make('Order today')->schema([self::shop()]),
                    Tab::make('Numbers')->schema([self::proof()]),
                    Tab::make('Office, services, reels')->schema([self::middle()]),
                    Tab::make('Questions')->schema([self::faq()]),
                    Tab::make('Closing')->schema([self::cta()]),
                    Tab::make('Search')->schema([self::seo()]),
                ])
                ->persistTabInQueryString()
                ->columnSpanFull(),
        ];
    }

    /** "Can use: {kitFrom}, {nfcFrom}, ..." under any box that fills tokens. */
    private static function tokenHelp(): string
    {
        $tokens = app(ContentRegistry::class)->tokens('home');

        return 'Can use: {'.implode('}, {', $tokens).'}';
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
        return Group::make([
            Fields::text('eyebrow', 'Line above the headline', required: false)
                ->helperText('Optional. Leave empty for no line.')
                ->columnSpanFull(),
            Fields::text('headline', 'Headline')->minLength(10)->columnSpanFull(),
            Fields::paragraph('summary', 'Summary'),
            self::link('primary', 'Gold button'),
            self::link('secondary', 'Outline button'),
        ])->statePath('hero')->columns(2);
    }

    private static function audiences(): Group
    {
        return Group::make([
            Fields::text('heading', 'Heading')->columnSpanFull(),
            Repeater::make('items')
                ->label('Lanes')
                ->schema([
                    Select::make('id')
                        ->label('Icon')
                        ->options(['business' => 'Building (business)', 'learners' => 'Cap (learners)', 'schools' => 'School', 'partners' => 'Handshake (partners)'])
                        ->required(),
                    Fields::text('kicker', 'Small line'),
                    Fields::text('title', 'Title')->columnSpanFull(),
                    Fields::paragraph('pitch', 'Pitch', rows: 2)->helperText(self::tokenHelp()),
                    Fields::links('links', 'Links', withDetail: false)->minItems(1),
                    self::link('cta', 'Button'),
                ])
                ->columns(2)
                ->minItems(1)
                ->maxItems(4)
                ->reorderable()
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
        ])->statePath('audiences');
    }

    private static function security(): Group
    {
        return Group::make([
            Fields::text('kicker', 'Small line'),
            Fields::text('buttonLabel', 'Button text'),
            Fields::text('title', 'Title')->columnSpanFull(),
            Fields::paragraph('summary', 'Summary')->helperText('Must mention "access control" somewhere in this band. '.self::tokenHelp()),
            Fields::text('whatsappLabel', 'WhatsApp button text'),
            Fields::text('whatsappMessage', 'WhatsApp opens with'),
        ])->statePath('security')->columns(2);
    }

    private static function shop(): Group
    {
        return Group::make([
            Fields::text('heading', 'Heading')->columnSpanFull(),
            Repeater::make('offers')
                ->label('Cards')
                ->schema([
                    Fields::text('kicker', 'Small line'),
                    Fields::text('href', 'Opens page')->startsWith('/'),
                    Fields::text('price', 'Large line')->helperText('e.g. From {kitFrom}. '.self::tokenHelp())->columnSpanFull(),
                    Fields::paragraph('text', 'Text', rows: 2),
                    Fields::text('cta', 'Link text'),
                ])
                ->columns(2)
                ->minItems(1)
                ->maxItems(3)
                ->reorderable()
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['kicker'] ?? null)
                ->columnSpanFull(),
            Fields::paragraph('note', 'Small print', rows: 2)->helperText(self::tokenHelp()),
        ])->statePath('shop');
    }

    private static function proof(): Group
    {
        return Group::make([
            Repeater::make('items')
                ->label('Numbers band')
                ->helperText('The number is counted by the site; pick what it counts.')
                ->schema([
                    Select::make('count')
                        ->label('Counts')
                        ->options(['products' => 'Software products', 'portfolio' => 'Portfolio projects', 'kits' => 'Robotics kits', 'bootcamp' => 'Bootcamp builds'])
                        ->required(),
                    Fields::text('label', 'Label'),
                    Fields::text('href', 'Opens page')->startsWith('/'),
                ])
                ->columns(3)
                ->minItems(1)
                ->maxItems(4)
                ->reorderable()
                ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                ->columnSpanFull(),
        ])->statePath('proof');
    }

    private static function middle(): Group
    {
        return Group::make([
            Section::make('Walk around the office')
                ->statePath('office')
                ->schema([Fields::text('title', 'Heading'), Fields::paragraph('intro', 'Intro', rows: 2)])
                ->columns(1),
            Section::make('Everything else we build')
                ->statePath('practices')
                ->schema([
                    Fields::text('heading', 'Heading'),
                    Fields::text('buttonLabel', 'Button text'),
                    Fields::links('items', 'Service links', withDetail: false)->minItems(1),
                ])
                ->columns(2),
            Section::make('Instagram reels')
                ->statePath('reels')
                ->schema([Fields::text('heading', 'Heading')]),
        ]);
    }

    private static function faq(): Group
    {
        return Group::make([
            Fields::text('heading', 'Heading')->columnSpanFull(),
            Repeater::make('items')
                ->label('Questions')
                ->helperText('Also sent to Google as FAQ data. '.self::tokenHelp())
                ->schema([
                    Fields::text('q', 'Question')->columnSpanFull(),
                    Textarea::make('a')->label('Answer')->required()->rows(3)->columnSpanFull(),
                ])
                ->minItems(1)
                ->reorderable()
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['q'] ?? null)
                ->columnSpanFull(),
        ])->statePath('faq');
    }

    private static function cta(): Group
    {
        return Group::make([
            Fields::text('title', 'Title'),
            Fields::text('whatsappLabel', 'WhatsApp button text'),
            Fields::paragraph('body', 'Body', rows: 2)->helperText(self::tokenHelp()),
            Fields::links('readFirst', '"Prefer to read first?" links', withDetail: false),
        ])->statePath('cta')->columns(2);
    }

    private static function seo(): Group
    {
        return Group::make([
            TextInput::make('title')->label('Title in search results and the browser tab')->required()->minLength(20)->maxLength(70),
            Textarea::make('description')->label('Description in search results')->required()->minLength(70)->maxLength(160)->rows(3)
                ->helperText('70 to 160 characters. Takes effect on the next site build.'),
        ])->statePath('seo');
    }

    public static function getPages(): array
    {
        return [
            'index' => ListHome::route('/'),
            'create' => CreateHome::route('/create'),
            'edit' => EditHome::route('/{record}/edit'),
        ];
    }
}
