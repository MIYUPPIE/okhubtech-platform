<?php

declare(strict_types=1);

namespace App\Filament\Resources\ServicePages;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use App\Filament\Resources\ServicePages\Pages\CreateServicePage;
use App\Filament\Resources\ServicePages\Pages\EditServicePage;
use App\Filament\Resources\ServicePages\Pages\ListServicePage;
use BackedEnum;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Schemas\Components\Section;
use Filament\Support\Icons\Heroicon;

/**
 * The six older service pages (3D, cybersecurity, digital marketing, drones,
 * networking, renewable energy). Each is its own route on the site, so none
 * can be added or deleted here.
 */
final class ServicePageResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedSquares2x2;

    protected static ?int $navigationSort = 7;

    protected static ?string $slug = 'content/services';

    public static function collection(): string
    {
        return 'services';
    }

    public static function intro(): string
    {
        return 'The /services pages for 3D, cybersecurity, digital marketing, drones, networking and renewable energy. The title and line also show in the /services list. No "500+" figures, impact claims or typed phone numbers and email addresses. The page updates within a minute; the search description on the next site build.';
    }

    public static function contentFields(): array
    {
        return [
            Section::make('Page')
                ->columns(2)
                ->columnSpanFull()
                ->schema([
                    Fields::key('slug', 'Address under /services/'),
                    Fields::text('title', 'Title')->maxLength(45)->helperText('Page heading, search title and name in the services list.'),
                    Fields::text('tagline', 'Line under the title')->minLength(5)->columnSpanFull()
                        ->helperText('Also the line in the /services list.'),
                    Fields::paragraph('intro', 'Introduction', required: false)
                        ->helperText('Optional. Leave empty for none.'),
                    Fields::paragraph('description', 'Search description', rows: 2)
                        ->minLength(70)
                        ->maxLength(160)
                        ->helperText('70 to 160 characters. Takes effect on the next site build.'),
                    Select::make('icon')
                        ->label('Icon')
                        ->options([
                            'layers' => 'Layers (3D)',
                            'shield' => 'Shield (security)',
                            'activity' => 'Chart (marketing)',
                            'plane' => 'Plane (drones)',
                            'network' => 'Network',
                            'zap' => 'Lightning (energy)',
                        ])
                        ->required(),
                ]),
            Fields::lines('offers', 'What it covers', min: 1, rows: 1),
            Repeater::make('notes')
                ->label('More sections')
                ->helperText('Optional. Link to a page on this site by writing [label](/path), e.g. [Contact our team](/contact).')
                ->schema([
                    Fields::text('title', 'Heading'),
                    Textarea::make('body')->label('Text')->required()->rows(3)->columnSpanFull(),
                ])
                ->reorderable()
                ->collapsible()
                ->defaultItems(0)
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListServicePage::route('/'),
            'create' => CreateServicePage::route('/create'),
            'edit' => EditServicePage::route('/{record}/edit'),
        ];
    }
}
