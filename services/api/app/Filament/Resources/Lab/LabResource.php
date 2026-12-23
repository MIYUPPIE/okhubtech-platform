<?php

declare(strict_types=1);

namespace App\Filament\Resources\Lab;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use Filament\Forms\Components\Select;
use Filament\Schemas\Components\Utilities\Get;
use App\Filament\Resources\Lab\Pages\CreateLab;
use App\Filament\Resources\Lab\Pages\EditLab;
use App\Filament\Resources\Lab\Pages\ListLab;
use BackedEnum;
use Filament\Support\Icons\Heroicon;

final class LabResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBeaker;

    protected static ?int $navigationSort = 6;

    protected static ?string $slug = 'content/lab';

    public static function collection(): string
    {
        return 'lab';
    }

    public static function intro(): string
    {
        return 'Shown on /lab. Only our own work: no third-party courses, forks, client names, emails or server addresses.';
    }

    public static function contentFields(): array
    {
        return [
            Fields::key('slug'),
            Select::make('kind')
                ->options([
                    'research' => 'Research',
                    'paper' => 'Paper',
                    'prototype' => 'Prototype',
                    'tool' => 'Tool',
                    'teaching' => 'Teaching',
                ])
                ->required()
                ->live(),
            Fields::text('title', 'Title'),
            Fields::text('status', 'Status')->helperText('How far it has got. A paper starts with "Submitted"; never claim publication.'),
            Fields::text('tagline', 'Tagline')->columnSpanFull(),
            Fields::paragraph('summary', 'Summary'),
            Fields::lines('points', 'Key points', 2),
            Fields::tags('authors', 'Authors')
                ->visible(fn (Get $get): bool => $get('kind') === 'paper'),
            Fields::tags('stack', 'Stack', 1),
            Fields::links('links', 'Links', withDetail: false),
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListLab::route('/'),
            'create' => CreateLab::route('/create'),
            'edit' => EditLab::route('/{record}/edit'),
        ];
    }
}
