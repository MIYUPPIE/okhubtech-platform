<?php

declare(strict_types=1);

namespace App\Filament\Resources\BootcampPage;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use App\Filament\Content\PageFields;
use App\Filament\Resources\BootcampPage\Pages\CreateBootcampPage;
use App\Filament\Resources\BootcampPage\Pages\EditBootcampPage;
use App\Filament\Resources\BootcampPage\Pages\ListBootcampPage;
use BackedEnum;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Support\Icons\Heroicon;

/**
 * Everything /bootcamp says: the enrolling cohort (ages, length, tuition,
 * the practical/theory split), its week-by-week plan, timetables, laptop
 * requirement, how it is taught and marked, challenges, fees, the optional
 * store, and the copy around the current cohort's builds. The builds are
 * under Bootcamp projects; the apply buttons open the enquiry form.
 *
 * ContentValidator::bootcampRules refuses a plan that does not add up
 * (weeks, 90/10, marks, timetables, fees, store prices), so a save cannot
 * publish a page that contradicts itself.
 */
final class BootcampPageResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedAcademicCap;

    protected static ?int $navigationSort = 8;

    protected static ?string $slug = 'content/bootcamp';

    private const SLUG = '/^[a-z0-9]+(?:-[a-z0-9]+)*$/';

    public static function collection(): string
    {
        return 'bootcamp';
    }

    public static function intro(): string
    {
        return 'The /bootcamp page. Never type a count or a price in the words: write {tuition}, {ageRange}, {weeks} or {BuildCount} and the site fills them from the numbers under Cohort and from the published builds. No "500+" figures, awards won or impact claims, and no "academy" or "kids". Weeks must run 1 to the number of weeks, practical and theory must add up to 100, and marks must add up to 100. Changes show on the next site build.';
    }

    public static function contentFields(): array
    {
        $help = PageFields::tokenHelp('bootcamp');

        return [
            Tabs::make('Sections')
                ->tabs([
                    Tab::make('Cohort and hero')->schema([
                        Section::make('Cohort')
                            ->description('The numbers the page quotes. Words elsewhere use them through {tokens}.')
                            ->statePath('cohort')
                            ->schema([
                                Fields::text('name', 'Programme name')->maxLength(60)->helperText('The page title, and {cohortName} on /schools and /studio.'),
                                Fields::text('intake', 'Cohort enrolling')->maxLength(40)->helperText('e.g. 2027 cohort. The apply form records it; {intake} in the words.'),
                                self::count('ageMin', 'Youngest age'),
                                self::count('ageMax', 'Oldest age'),
                                self::count('months', 'Length in months'),
                                self::count('weeks', 'Length in weeks')->helperText('The plan must number its weeks 1 to this.'),
                                Fields::naira('tuitionNaira', 'Tuition per student'),
                                self::percent('practicalPercent', 'Practical share'),
                                self::percent('theoryPercent', 'Theory share')->helperText('Practical and theory add up to 100. The timetables must keep theory within 5 points of this.'),
                            ])
                            ->columns(3),
                        Section::make('Hero')
                            ->statePath('hero')
                            ->schema([
                                Fields::text('eyebrow', 'Line above the title')->helperText($help),
                                Fields::text('title', 'Title'),
                                Fields::paragraph('intro', 'Intro', rows: 3)->helperText($help),
                                Repeater::make('facts')
                                    ->label('Figures under the hero')
                                    ->schema([
                                        Fields::text('value', 'Figure')->helperText('A token, e.g. {tuition}'),
                                        Fields::text('label', 'Label'),
                                    ])
                                    ->columns(2)
                                    ->minItems(1)
                                    ->maxItems(4)
                                    ->reorderable()
                                    ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                                    ->columnSpanFull(),
                                Fields::text('laptopNote', 'Line under the figures')->columnSpanFull(),
                                Repeater::make('onThisPage')
                                    ->label('On this page')
                                    ->schema([
                                        Select::make('href')->label('Section')->options(self::sections())->required(),
                                        Fields::text('label', 'Text'),
                                    ])
                                    ->columns(2)
                                    ->minItems(1)
                                    ->reorderable()
                                    ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                                    ->columnSpanFull(),
                            ])
                            ->columns(2),
                        Section::make('Promises')
                            ->statePath('promises')
                            ->schema([
                                Fields::text('eyebrow', 'Small line'),
                                Fields::text('title', 'Heading'),
                                self::steps('items', 'Promises'),
                            ])
                            ->columns(2),
                    ]),
                    Tab::make('Method and plan')->schema([
                        Section::make('How it works')
                            ->statePath('method')
                            ->schema([
                                ...self::heading($help),
                                self::steps('steps', 'Steps every topic runs through'),
                                Fields::text('contrastCaption', 'Caption over the comparison')->columnSpanFull(),
                                Repeater::make('contrast')
                                    ->label('Elsewhere / here')
                                    ->schema([Fields::text('usual', 'Elsewhere'), Fields::text('here', 'Here')])
                                    ->columns(2)
                                    ->minItems(1)
                                    ->reorderable()
                                    ->itemLabel(fn (array $state): ?string => $state['here'] ?? null)
                                    ->columnSpanFull(),
                            ])
                            ->columns(2),
                        Section::make('Week-by-week plan')
                            ->statePath('curriculum')
                            ->schema([
                                ...self::heading($help),
                                Repeater::make('months')
                                    ->label('Months')
                                    ->schema([
                                        self::slug('id', 'Anchor id'),
                                        self::count('month', 'Month number'),
                                        Fields::text('theme', 'Theme'),
                                        Fields::text('title', 'Title'),
                                        Repeater::make('weeks')
                                            ->label('Weeks')
                                            ->schema([
                                                self::count('week', 'Week'),
                                                Fields::text('activity', 'What they do'),
                                                Fields::text('output', 'What they take away'),
                                            ])
                                            ->columns(3)
                                            ->minItems(1)
                                            ->reorderable()
                                            ->itemLabel(fn (array $state): ?string => isset($state['week']) ? 'Week '.$state['week'] : null)
                                            ->columnSpanFull(),
                                        Fields::paragraph('challenge', 'Real-world challenge', rows: 2),
                                        Fields::tags('extras', 'Other builds this month (optional)'),
                                        Fields::paragraph('note', 'Note (optional)', required: false, rows: 2),
                                    ])
                                    ->columns(2)
                                    ->minItems(1)
                                    ->reorderable()
                                    ->collapsible()
                                    ->itemLabel(fn (array $state): ?string => isset($state['month']) ? 'Month '.$state['month'].': '.($state['title'] ?? '') : null)
                                    ->columnSpanFull(),
                            ])
                            ->columns(2),
                    ]),
                    Tab::make('Timetable and laptop')->schema([
                        Section::make('Timetable')
                            ->statePath('timetable')
                            ->schema([
                                ...self::heading($help),
                                Repeater::make('tables')
                                    ->label('Timetables')
                                    ->schema([
                                        self::slug('id', 'Id'),
                                        Fields::text('label', 'Label, e.g. During school term'),
                                        Fields::text('when', 'Days, e.g. Saturdays'),
                                        Repeater::make('slots')
                                            ->label('Slots')
                                            ->schema([
                                                Fields::text('time', 'Time')->regex('/^\d{1,2}:\d{2} to \d{1,2}:\d{2}$/')->helperText('e.g. 9:00 to 9:20'),
                                                Fields::text('activity', 'Activity'),
                                                Select::make('kind')->label('Counts as')->options(['theory' => 'Theory', 'practical' => 'Practical', 'break' => 'Break (not counted)'])->required(),
                                            ])
                                            ->columns(3)
                                            ->minItems(1)
                                            ->reorderable()
                                            ->itemLabel(fn (array $state): ?string => $state['time'] ?? null)
                                            ->columnSpanFull(),
                                    ])
                                    ->columns(3)
                                    ->minItems(1)
                                    ->collapsible()
                                    ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                                    ->columnSpanFull(),
                            ])
                            ->columns(2),
                        Section::make('Laptop')
                            ->statePath('laptop')
                            ->schema([
                                ...self::heading($help),
                                Repeater::make('spec')
                                    ->label('Specification')
                                    ->schema([Fields::text('part', 'Part'), Fields::text('minimum', 'Minimum'), Fields::text('recommended', 'Recommended')])
                                    ->columns(3)
                                    ->minItems(1)
                                    ->reorderable()
                                    ->itemLabel(fn (array $state): ?string => $state['part'] ?? null)
                                    ->columnSpanFull(),
                                Fields::lines('uses', 'What the laptop is for', min: 1, rows: 1),
                                Repeater::make('software')
                                    ->label('Installed before the first session')
                                    ->schema([Fields::text('name', 'Program'), Fields::text('purpose', 'Used for')])
                                    ->columns(2)
                                    ->minItems(1)
                                    ->reorderable()
                                    ->itemLabel(fn (array $state): ?string => $state['name'] ?? null)
                                    ->columnSpanFull(),
                                Fields::text('softwareNote', 'Note under the software')->columnSpanFull(),
                            ])
                            ->columns(2),
                    ]),
                    Tab::make('Teaching and challenges')->schema([
                        Section::make('Teach to learn')
                            ->statePath('teach')
                            ->schema([
                                ...self::heading($help),
                                self::steps('steps', 'Steps'),
                                Fields::lines('rules', 'Rules', min: 1, rows: 1),
                                Fields::text('rulesNote', 'Note under the rules')->columnSpanFull(),
                                Repeater::make('assessment')
                                    ->label('How each student is marked (weights add up to 100)')
                                    ->schema([Fields::text('area', 'Area'), self::percent('weight', 'Weight')])
                                    ->columns(2)
                                    ->minItems(1)
                                    ->reorderable()
                                    ->itemLabel(fn (array $state): ?string => $state['area'] ?? null)
                                    ->columnSpanFull(),
                                Fields::text('assessmentNote', 'Note under the marks')->columnSpanFull(),
                                Fields::tags('portfolio', 'What each portfolio holds', min: 1),
                            ])
                            ->columns(2),
                        Section::make('Challenges and rewards')
                            ->statePath('challenges')
                            ->schema([
                                ...self::heading($help),
                                self::steps('events', 'Events'),
                                Repeater::make('points')
                                    ->label('Points')
                                    ->schema([Fields::text('achievement', 'For'), self::count('points', 'Points')])
                                    ->columns(2)
                                    ->minItems(1)
                                    ->reorderable()
                                    ->itemLabel(fn (array $state): ?string => $state['achievement'] ?? null)
                                    ->columnSpanFull(),
                                Fields::tags('prizes', 'Prizes at the end of the cohort', min: 1),
                            ])
                            ->columns(2),
                    ]),
                    Tab::make('Fees and store')->schema([
                        Section::make('Fees')
                            ->description('Tuition itself is under Cohort and hero. The laptop must stay in admission and in "not included".')
                            ->statePath('fees')
                            ->schema([
                                ...self::heading($help),
                                Fields::lines('admission', 'Admission requirements', min: 1, rows: 1),
                                Fields::lines('includes', 'Tuition includes', min: 1, rows: 1),
                                Fields::lines('excludes', 'Not included', min: 1, rows: 1),
                                Fields::text('excludesNote', 'Note under "not included"')->columnSpanFull(),
                            ])
                            ->columns(2),
                        Section::make('Store')
                            ->statePath('store')
                            ->schema([
                                ...self::heading($help),
                                Repeater::make('packages')
                                    ->label('Packages')
                                    ->schema([
                                        self::slug('id', 'Id'),
                                        Fields::text('name', 'Name'),
                                        Fields::naira('priceMin', 'Guide price from'),
                                        Fields::naira('priceMax', 'Guide price to'),
                                        Fields::tags('contents', 'Contents', min: 1),
                                    ])
                                    ->columns(2)
                                    ->minItems(1)
                                    ->reorderable()
                                    ->collapsible()
                                    ->itemLabel(fn (array $state): ?string => $state['name'] ?? null)
                                    ->columnSpanFull(),
                                Fields::lines('how', 'How buying works', min: 1, rows: 1),
                            ])
                            ->columns(2),
                    ]),
                    Tab::make('Builds')->schema([
                        Group::make([
                            ...self::heading($help),
                            Repeater::make('loop')
                                ->label('The loop every build runs')
                                ->schema([
                                    Select::make('icon')->label('Icon')->options(['radar' => 'Radar (sensing)', 'cpu' => 'Chip (decisions)', 'zap' => 'Lightning (actuation)'])->required(),
                                    Fields::text('label', 'Text'),
                                ])
                                ->columns(2)
                                ->minItems(1)
                                ->maxItems(5)
                                ->reorderable()
                                ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                                ->columnSpanFull(),
                        ])->statePath('builds')->columns(2),
                    ]),
                    Tab::make('YouTube and closing')->schema([
                        Section::make('Follow the builds')
                            ->statePath('follow')
                            ->schema([
                                Fields::text('eyebrow', 'Small line'),
                                Fields::text('linkLabel', 'Link text'),
                                Fields::text('title', 'Heading')->columnSpanFull(),
                            ])
                            ->columns(2),
                        Section::make('Closing panel')
                            ->statePath('cta')
                            ->schema([
                                Fields::text('title', 'Heading')->helperText($help),
                                Fields::paragraph('body', 'Line under it', rows: 2)->helperText($help),
                            ]),
                    ]),
                    Tab::make('Search')->schema([PageFields::seo(withTitle: false, help: 'The title is the programme name. '.$help)]),
                ])
                ->persistTabInQueryString()
                ->columnSpanFull(),
        ];
    }

    /** "#how-it-works" => "How it works": the sections /bootcamp renders (BOOTCAMP_SECTIONS on the site). */
    private static function sections(): array
    {
        $ids = ['how-it-works', 'curriculum', 'timetable', 'laptop', 'teach-to-learn', 'challenges', 'fees', 'store', 'current-cohort'];
        $options = [];
        foreach ($ids as $id) {
            $options["#{$id}"] = ucfirst(str_replace('-', ' ', $id));
        }

        return $options;
    }

    /** The small line, heading and intro every cohort section opens with. */
    private static function heading(string $help): array
    {
        return [
            Fields::text('eyebrow', 'Small line')->helperText($help),
            Fields::text('title', 'Heading')->helperText($help),
            Fields::paragraph('intro', 'Intro', rows: 3)->helperText($help),
        ];
    }

    /** Numbered rows: a title and one line each. */
    private static function steps(string $name, string $label): Repeater
    {
        return Repeater::make($name)
            ->label($label)
            ->schema([Fields::text('title', 'Title'), Fields::text('detail', 'Line')])
            ->columns(2)
            ->minItems(1)
            ->reorderable()
            ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
            ->columnSpanFull();
    }

    private static function count(string $name, string $label): TextInput
    {
        return TextInput::make($name)->label($label)->required()->integer()->minValue(1);
    }

    private static function percent(string $name, string $label): TextInput
    {
        return TextInput::make($name)->label($label)->required()->integer()->minValue(0)->maxValue(100)->suffix('%');
    }

    private static function slug(string $name, string $label): TextInput
    {
        return TextInput::make($name)->label($label)->required()->maxLength(64)->regex(self::SLUG)->helperText('Lowercase words joined by hyphens.');
    }

    public static function getPages(): array
    {
        return [
            'index' => ListBootcampPage::route('/'),
            'create' => CreateBootcampPage::route('/create'),
            'edit' => EditBootcampPage::route('/{record}/edit'),
        ];
    }
}
