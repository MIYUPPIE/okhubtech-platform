<?php

declare(strict_types=1);

namespace App\Filament\Resources\SchoolsPage;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use App\Filament\Content\PageFields;
use App\Filament\Resources\SchoolsPage\Pages\CreateSchoolsPage;
use App\Filament\Resources\SchoolsPage\Pages\EditSchoolsPage;
use App\Filament\Resources\SchoolsPage\Pages\ListSchoolsPage;
use App\Models\ContentEntry;
use BackedEnum;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Support\Icons\Heroicon;

/**
 * The /schools page. The book's chapters, the ten sessions and the
 * three-day timetable are not here: they must match the schools PDF word for
 * word (scripts/verify-kits.mjs), so they change with the PDF, in the site's
 * lib/schools.ts. Kit prices and lab pack totals come from the kits
 * catalogue. The proposal buttons belong to the enquiry form.
 */
final class SchoolsPageResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBuildingLibrary;

    protected static ?int $navigationSort = 9;

    protected static ?string $slug = 'content/schools';

    public const SECTIONS = [
        '#three-parts' => 'The partnership',
        '#student-lab' => 'Student lab',
        '#staff-training' => 'Staff training',
        '#the-book' => 'The textbook',
        '#lab-packs' => 'Lab packs',
        '#who-does-what' => 'Who does what',
        '#footage' => 'Footage',
    ];

    public static function collection(): string
    {
        return 'schools';
    }

    public static function intro(): string
    {
        return 'The /schools page. Never type a count or a price: write {BuildCount}, {KitCount}, {packDiscounts} and the other values listed under each box. No guarantees, rankings, unsourced figures or named schools. Changes show on the next site build.';
    }

    public static function contentFields(): array
    {
        return [
            Tabs::make('Sections')
                ->tabs([
                    Tab::make('Hero and parts')->schema([self::hero(), self::parts()]),
                    Tab::make('Student lab')->schema([self::studentLab()]),
                    Tab::make('Staff training')->schema([self::staff()]),
                    Tab::make('Book and lab packs')->schema([self::book(), self::labPacks()]),
                    Tab::make('Who does what')->schema([self::roles()]),
                    Tab::make('Footage and closing')->schema([self::closing()]),
                    Tab::make('Search')->schema([PageFields::seo(help: self::help())]),
                ])
                ->persistTabInQueryString()
                ->columnSpanFull(),
        ];
    }

    private static function help(): string
    {
        return PageFields::tokenHelp('schools');
    }

    private static function anchor(string $name, string $label, bool $required = true): Select
    {
        return Select::make($name)->label($label)->options(self::SECTIONS)->required($required);
    }

    private static function hero(): Group
    {
        return Group::make([
            Fields::text('eyebrow', 'Line above the headline')->columnSpanFull(),
            Fields::paragraph('title', 'Headline', rows: 2),
            Fields::paragraph('intro', 'Intro', rows: 4)->helperText(self::help()),
            Repeater::make('onThisPage')
                ->label('"On this page" links')
                ->schema([Fields::text('label', 'Text'), self::anchor('href', 'Section')])
                ->columns(2)
                ->minItems(1)
                ->reorderable()
                ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                ->columnSpanFull(),
        ])->statePath('hero')->columns(2);
    }

    private static function parts(): Section
    {
        return Section::make('The partnership, in parts')
            ->statePath('parts')
            ->schema([
                Fields::text('eyebrow', 'Small line'),
                Fields::text('readMore', 'Link text'),
                Fields::text('title', 'Heading')->columnSpanFull(),
                Repeater::make('items')
                    ->label('Parts')
                    ->schema([
                        Fields::text('title', 'Title'),
                        self::anchor('href', 'Read more opens', required: false)->helperText('Leave empty for no link.'),
                        Fields::paragraph('detail', 'Detail', rows: 2)->helperText(self::help()),
                    ])
                    ->columns(2)
                    ->minItems(1)
                    ->maxItems(6)
                    ->reorderable()
                    ->collapsible()
                    ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                    ->columnSpanFull(),
            ])
            ->columns(2);
    }

    private static function studentLab(): Group
    {
        $kits = ContentEntry::query()->inCollection('kits')->orderBy('position')->pluck('key')->all();

        return Group::make([
            Fields::text('eyebrow', 'Small line'),
            Fields::text('title', 'Heading')->helperText(self::help()),
            Fields::text('introBefore', 'Intro, before the bootcamp link', required: false),
            Fields::text('introLink', 'Bootcamp link text')->helperText('e.g. {cohortName}'),
            Fields::text('introAfter', 'Intro, after the link', required: false)->columnSpanFull(),
            Fields::text('pathwayHeading', 'Pathway heading')->columnSpanFull(),
            Repeater::make('pathway')
                ->label('JSS1 to SS3 pathway')
                ->schema([
                    Fields::text('stage', 'Stage'),
                    Fields::text('level', 'Class levels'),
                    Fields::paragraph('detail', 'Detail', rows: 2),
                    Fields::text('chapters', 'Book chapters'),
                    TagsInput::make('kits')->label('Kits (catalogue slugs)')->suggestions($kits)->reorderable()
                        ->helperText('Empty shows "any lab kit".'),
                ])
                ->columns(2)
                ->minItems(1)
                ->reorderable()
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['stage'] ?? null)
                ->columnSpanFull(),
            Fields::text('toolsHeading', 'Tools heading')->columnSpanFull(),
            Repeater::make('tools')
                ->label('Tools')
                ->schema([
                    Fields::text('tool', 'Tool'),
                    Fields::text('level', 'Class levels'),
                    Fields::paragraph('detail', 'Detail', rows: 2),
                ])
                ->columns(2)
                ->minItems(1)
                ->reorderable()
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['tool'] ?? null)
                ->columnSpanFull(),
        ])->statePath('studentLab')->columns(2);
    }

    private static function staff(): Group
    {
        return Group::make([
            Fields::text('eyebrow', 'Small line'),
            Fields::text('title', 'Heading'),
            Fields::paragraph('intro', 'Intro', rows: 4),
            Repeater::make('tracks')
                ->label('Training tracks')
                ->schema([
                    TextInput::make('track')->label('Letter')->required()->maxLength(2),
                    Fields::text('title', 'Title'),
                    Fields::paragraph('detail', 'Detail', rows: 2)->helperText(self::help()),
                ])
                ->columns(2)
                ->minItems(1)
                ->reorderable()
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
            Fields::text('optionsHeading', 'Training options heading')->columnSpanFull(),
            Repeater::make('options')
                ->label('The two training options (contact hours and timetable come from the session plan)')
                ->schema([
                    Select::make('key')->label('Which')->options(['intensive' => 'The intensive', 'academy' => 'The academy'])->required()->disabled()->dehydrated(),
                    Fields::text('name', 'Name')->helperText(self::help()),
                    Fields::text('when', 'When')->columnSpanFull(),
                    Fields::text('builds', 'Teachers build'),
                    Fields::text('bestFor', 'Best for'),
                    Fields::paragraph('after', 'After', rows: 2),
                    Fields::text('timetableLabel', 'Timetable link text'),
                ])
                ->columns(2)
                ->addable(false)
                ->deletable(false)
                ->reorderable()
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['name'] ?? null)
                ->columnSpanFull(),
            Fields::text('handoverHeading', 'Handover heading')->columnSpanFull(),
            Repeater::make('handover')
                ->label('Handover, term by term')
                ->schema([
                    Fields::text('term', 'When'),
                    Fields::text('title', 'Title'),
                    Fields::paragraph('detail', 'Detail', rows: 2),
                ])
                ->columns(2)
                ->minItems(1)
                ->reorderable()
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
        ])->statePath('staff')->columns(2);
    }

    private static function book(): Section
    {
        return Section::make('The textbook (title, author and numbers come from the book)')
            ->statePath('book')
            ->schema([
                Fields::text('eyebrow', 'Small line'),
                Fields::text('bylineSuffix', 'After "By the author"'),
                Fields::paragraph('description', 'Description', rows: 4),
            ])
            ->columns(2);
    }

    private static function labPacks(): Section
    {
        return Section::make('Lab packs (packs and totals come from the kits catalogue)')
            ->statePath('labPacks')
            ->schema([
                Fields::text('eyebrow', 'Small line'),
                Fields::text('allKitsLabel', 'Button text'),
                Fields::text('title', 'Heading')->columnSpanFull(),
                Fields::paragraph('intro', 'Intro', rows: 3)->helperText(self::help()),
                Section::make('Kits for the intensive')
                    ->statePath('intensive')
                    ->schema([
                        Fields::text('eyebrow', 'Small line'),
                        Fields::text('title', 'Heading')->helperText(self::help()),
                        Fields::paragraph('body', 'Text', rows: 2),
                    ])
                    ->columns(2)
                    ->columnSpanFull(),
            ])
            ->columns(2);
    }

    private static function roles(): Group
    {
        return Group::make([
            Fields::text('eyebrow', 'Small line'),
            Fields::text('title', 'Heading'),
            Fields::text('okhubTitle', 'OKHub column heading'),
            Fields::text('schoolTitle', 'School column heading'),
            Fields::lines('okhub', 'OKHub provides', 1, 1),
            Fields::lines('school', 'The school provides', 1, 1),
            Fields::text('milestonesHeading', 'Targets heading')->columnSpanFull(),
            Repeater::make('milestones')
                ->label('Proposed targets')
                ->schema([
                    Fields::text('when', 'When'),
                    Fields::paragraph('what', 'What', rows: 2)->helperText(self::help()),
                ])
                ->columns(2)
                ->minItems(1)
                ->reorderable()
                ->itemLabel(fn (array $state): ?string => $state['when'] ?? null)
                ->columnSpanFull(),
            Fields::text('milestonesNote', 'Small print under the targets')->columnSpanFull(),
        ])->statePath('roles')->columns(2);
    }

    private static function closing(): Group
    {
        return Group::make([
            Section::make('Classroom footage')
                ->statePath('footage')
                ->schema([
                    Fields::text('eyebrow', 'Small line'),
                    Fields::text('linkLabel', 'Button text'),
                    Fields::text('title', 'Heading')->columnSpanFull(),
                ])
                ->columns(2),
            Section::make('Closing panel')
                ->statePath('cta')
                ->schema([
                    Fields::text('title', 'Heading'),
                    Fields::paragraph('body', 'Text', rows: 3),
                ]),
        ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListSchoolsPage::route('/'),
            'create' => CreateSchoolsPage::route('/create'),
            'edit' => EditSchoolsPage::route('/{record}/edit'),
        ];
    }
}
