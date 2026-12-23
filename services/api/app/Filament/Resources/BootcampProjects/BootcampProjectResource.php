<?php

declare(strict_types=1);

namespace App\Filament\Resources\BootcampProjects;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use Filament\Forms\Components\Select;
use App\Filament\Resources\BootcampProjects\Pages\CreateBootcampProject;
use App\Filament\Resources\BootcampProjects\Pages\EditBootcampProject;
use App\Filament\Resources\BootcampProjects\Pages\ListBootcampProject;
use BackedEnum;
use Filament\Support\Icons\Heroicon;

final class BootcampProjectResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedAcademicCap;

    protected static ?int $navigationSort = 5;

    protected static ?string $slug = 'content/bootcamp-projects';

    public static function collection(): string
    {
        return 'bootcamp-projects';
    }

    public static function intro(): string
    {
        return 'Shown on /bootcamp, the studio and schools pages. List only what the current cohort actually builds.';
    }

    public static function contentFields(): array
    {
        return [
            Fields::key('id', 'Id'),
            Fields::text('title', 'Title'),
            Fields::paragraph('summary', 'What it does', rows: 2),
            Fields::lines('capabilities', 'What the build must demonstrate', 1, 1),
            Fields::text('board', 'Controller board', false)->helperText('Only if the board was actually named, e.g. ESP32-S3.'),
            Select::make('icon')
                ->options([
                    'Car' => 'Car',
                    'Bot' => 'Robot',
                    'School' => 'School',
                    'Hand' => 'Hand',
                    'Droplets' => 'Water',
                    'TrainFront' => 'Train',
                ])
                ->required(),
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListBootcampProject::route('/'),
            'create' => CreateBootcampProject::route('/create'),
            'edit' => EditBootcampProject::route('/{record}/edit'),
        ];
    }
}
