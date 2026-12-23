<?php

declare(strict_types=1);

namespace App\Filament\Resources\CompanyPages;

use App\Content\ContentRegistry;
use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use App\Filament\Resources\CompanyPages\Pages\CreateCompanyPages;
use App\Filament\Resources\CompanyPages\Pages\EditCompanyPages;
use App\Filament\Resources\CompanyPages\Pages\ListCompanyPages;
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
 * /about and /contact, one document, a tab per part of each page.
 *
 * Counts and contact details are never typed: copy uses {tokens} such as
 * {productCount} and {email}, which the site fills in. The tokens come from
 * the content contract (rules.json), generated from lib/pages.ts.
 */
final class CompanyPagesResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedInformationCircle;

    protected static ?int $navigationSort = 8;

    protected static ?string $slug = 'content/pages';

    private const LINK_TOKENS = ['{mailto}', '{tel}', '{whatsapp}', '{instagram}', '{facebook}'];

    public static function collection(): string
    {
        return 'pages';
    }

    public static function intro(): string
    {
        return 'The words on /about and /contact. Never type a count, a phone number or an email address: write {productCount}, {phone}, {email} and the other values listed under each box. Change the details themselves under Contact details. No "500+" figures or impact claims. Links open a page on this site or a contact link such as {whatsapp}. Updates within a minute; search titles on the next site build.';
    }

    public static function contentFields(): array
    {
        return [
            Tabs::make('Pages')
                ->tabs([
                    Tab::make('About: top')->schema([self::head('about')]),
                    Tab::make('About: photo and story')->schema([self::aboutStory()]),
                    Tab::make('Contact: top')->schema([self::head('contact')]),
                    Tab::make('Contact: form and channels')->schema([self::contactForm()]),
                ])
                ->persistTabInQueryString()
                ->columnSpanFull(),
        ];
    }

    /** "Can use: {productCount}, {email}, ..." under any box that fills tokens. */
    private static function tokenHelp(): string
    {
        $tokens = array_filter(
            app(ContentRegistry::class)->tokens('pages'),
            static fn (string $t): bool => ! in_array("{{$t}}", self::LINK_TOKENS, true),
        );

        return 'Can use: {'.implode('}, {', $tokens).'}';
    }

    private static function hrefField(string $name = 'href', bool $required = true): TextInput
    {
        return TextInput::make($name)
            ->label('Opens')
            ->required($required)
            ->regex('/^(\/|\{(mailto|tel|whatsapp|instagram|facebook)\}$)/')
            ->helperText('A page on this site (/products), a file (/media/docs/x.pdf), or '.implode(', ', self::LINK_TOKENS).'.');
    }

    private static function link(string $name, string $label): Section
    {
        return Section::make($label)
            ->statePath($name)
            ->schema([Fields::text('label', 'Text')->minLength(2)->helperText(self::tokenHelp()), self::hrefField()])
            ->columns(2)
            ->columnSpan(1);
    }

    /** The parts both pages share: search, hero, figures, the two lists and further reading. */
    private static function head(string $page): Group
    {
        return Group::make([
            Section::make('Search result')
                ->statePath('seo')
                ->schema([
                    TextInput::make('title')->label('Title (the site adds " | OKHub Technology")')->required()->minLength(2)->maxLength(45),
                    Textarea::make('description')->label('Description')->required()->minLength(70)->maxLength(160)->rows(2)
                        ->helperText('70 to 160 characters. Takes effect on the next site build.'),
                ])
                ->columnSpanFull(),
            Fields::text('badge', 'Small line above the heading'),
            Fields::text('title', 'Heading')->minLength(10),
            Fields::paragraph('description', 'Introduction', rows: 2)->helperText(self::tokenHelp()),
            self::link('cta', 'Main button'),
            self::link('secondaryCta', 'Second button'),
            Repeater::make('highlights')
                ->label($page === 'about' ? 'Figures' : 'Beside the heading')
                ->schema([
                    Fields::text('label', 'Label'),
                    Fields::text('value', 'Value')->helperText('e.g. {productCount} or {phone}'),
                    Fields::text('caption', 'Caption')->columnSpanFull()->helperText(self::tokenHelp()),
                    self::hrefField(required: false)->helperText('Optional. '.implode(', ', self::LINK_TOKENS).' or a page on this site.'),
                ])
                ->columns(2)
                ->minItems(1)
                ->maxItems(4)
                ->reorderable()
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                ->columnSpanFull(),
            Repeater::make('sections')
                ->label('Two lists')
                ->schema([
                    Fields::text('eyebrow', 'Small line'),
                    Fields::text('title', 'Heading'),
                    Fields::paragraph('description', 'Text', rows: 2),
                    Fields::lines('bullets', 'Points', min: 1, rows: 1)->helperText(self::tokenHelp()),
                ])
                ->columns(2)
                ->minItems(1)
                ->maxItems(4)
                ->reorderable()
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
            Repeater::make('resources')
                ->label('Keep reading')
                ->schema([Fields::text('label', 'Text'), self::hrefField()])
                ->columns(2)
                ->reorderable()
                ->defaultItems(0)
                ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                ->columnSpanFull(),
        ])->statePath($page)->columns(2);
    }

    private static function aboutStory(): Group
    {
        return Group::make([
            Section::make('Photo beside the heading')
                ->statePath('photo')
                ->schema([
                    TextInput::make('src')->label('Picture')->required()->regex('/^\/media\/.+\.(webp|jpg|jpeg|png|avif)$/')
                        ->helperText('A file under public/media/, e.g. /media/video/students-actuator-class-poster.webp'),
                    Fields::text('alt', 'Description for screen readers')->minLength(10),
                    Fields::text('eyebrow', 'Small line under it'),
                    Fields::text('caption', 'Caption'),
                ])
                ->columns(2)
                ->columnSpanFull(),
            Section::make('Story')
                ->statePath('story')
                ->schema([
                    Fields::text('eyebrow', 'Small line'),
                    Fields::text('title', 'Heading'),
                    Fields::paragraph('body', 'Story'),
                    Repeater::make('statements')
                        ->label('Mission, vision and the like')
                        ->schema([Fields::text('heading', 'Heading'), Fields::text('detail', 'Text')])
                        ->columns(2)
                        ->minItems(1)
                        ->reorderable()
                        ->itemLabel(fn (array $state): ?string => $state['heading'] ?? null)
                        ->columnSpanFull(),
                    Repeater::make('signals')
                        ->label('What makes us different (numbered)')
                        ->schema([Fields::text('title', 'Heading'), Fields::text('copy', 'Text')])
                        ->columns(2)
                        ->minItems(1)
                        ->reorderable()
                        ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                        ->columnSpanFull(),
                ])
                ->columns(2)
                ->columnSpanFull(),
            Section::make('Closing panel')
                ->statePath('closing')
                ->schema([
                    Fields::text('title', 'Heading'),
                    Fields::text('contactLabel', 'Contact button text'),
                ])
                ->columns(2)
                ->columnSpanFull(),
        ])->statePath('about');
    }

    private static function contactForm(): Group
    {
        return Group::make([
            Fields::text('whatsappMessage', 'WhatsApp opens with')->columnSpanFull()
                ->helperText('Used wherever a link opens {whatsapp}.'),
            Section::make('Message form (also on /studio)')
                ->statePath('form')
                ->schema([
                    Fields::text('eyebrow', 'Small line'),
                    Fields::text('title', 'Heading'),
                    Fields::paragraph('intro', 'Text', rows: 2),
                    Fields::text('fallback', 'Line before the email address and phone number')->columnSpanFull(),
                    Repeater::make('options')
                        ->label('What is this about?')
                        ->schema([
                            Select::make('value')
                                ->label('Filed as')
                                ->options(['PARTNER' => 'Build (PARTNER)', 'ENROLL' => 'Training (ENROLL)', 'SUPPORT' => 'Support (SUPPORT)'])
                                ->required(),
                            Fields::text('label', 'Button text'),
                            Fields::text('summary', 'Line under the buttons')->columnSpanFull(),
                        ])
                        ->columns(2)
                        ->minItems(1)
                        ->maxItems(3)
                        ->reorderable()
                        ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                        ->columnSpanFull(),
                ])
                ->columns(2)
                ->columnSpanFull(),
            Repeater::make('channels')
                ->label('Direct channels')
                ->helperText('The kind picks the icon and where the row links. '.self::tokenHelp())
                ->schema([
                    Select::make('kind')
                        ->options([
                            'email' => 'Email', 'phone' => 'Call', 'whatsapp' => 'WhatsApp', 'visit' => 'Visit (no link)',
                            'instagram' => 'Instagram', 'facebook' => 'Facebook', 'bank' => 'Bank transfer (no link)',
                        ])
                        ->required(),
                    Fields::text('title', 'Label'),
                    Fields::text('detail', 'Large line'),
                    Fields::text('meta', 'Small line'),
                ])
                ->columns(2)
                ->minItems(1)
                ->reorderable()
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
        ])->statePath('contact');
    }

    public static function getPages(): array
    {
        return [
            'index' => ListCompanyPages::route('/'),
            'create' => CreateCompanyPages::route('/create'),
            'edit' => EditCompanyPages::route('/{record}/edit'),
        ];
    }
}
