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
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Support\Icons\Heroicon;

/**
 * The /bootcamp page around the build list: the cohort's name and status,
 * the hero line, the section headings and the closing panel. The builds
 * are under Bootcamp projects; the apply buttons belong to the enquiry form.
 */
final class BootcampPageResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedAcademicCap;

    protected static ?int $navigationSort = 8;

    protected static ?string $slug = 'content/bootcamp';

    public static function collection(): string
    {
        return 'bootcamp';
    }

    public static function intro(): string
    {
        return 'The /bootcamp page. Never type a count: write {BuildCount} or {buildCount} and the site counts the published builds. No "500+" figures, awards or impact claims, and no prices. Changes show on the next site build.';
    }

    public static function contentFields(): array
    {
        $help = PageFields::tokenHelp('bootcamp');

        return [
            Tabs::make('Sections')
                ->tabs([
                    Tab::make('Cohort and hero')->schema([
                        Section::make('Cohort')
                            ->statePath('cohort')
                            ->schema([
                                Fields::text('name', 'Name')->maxLength(60)->helperText('The page title, and {cohortName} everywhere else.'),
                                Fields::text('status', 'Line above the name'),
                            ])
                            ->columns(2),
                        Group::make([Fields::paragraph('intro', 'Hero line', rows: 2)->helperText($help)])->statePath('hero'),
                    ]),
                    Tab::make('Builds')->schema([
                        Group::make([
                            Fields::text('eyebrow', 'Small line'),
                            Fields::text('title', 'Heading')->helperText($help),
                            Fields::paragraph('intro', 'Intro', rows: 2)->helperText($help),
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
                            ->schema([Fields::text('title', 'Heading')]),
                    ]),
                    Tab::make('Search')->schema([PageFields::seo(withTitle: false, help: 'The title is the cohort name. '.$help)]),
                ])
                ->persistTabInQueryString()
                ->columnSpanFull(),
        ];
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
