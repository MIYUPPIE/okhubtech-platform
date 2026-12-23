<?php

declare(strict_types=1);

namespace App\Filament\Resources\Kits;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use Filament\Forms\Components\CheckboxList;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use App\Filament\Resources\Kits\Pages\CreateKit;
use App\Filament\Resources\Kits\Pages\EditKit;
use App\Filament\Resources\Kits\Pages\ListKit;
use BackedEnum;
use Filament\Support\Icons\Heroicon;

final class KitResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCpuChip;

    protected static ?int $navigationSort = 2;

    protected static ?string $slug = 'content/kits';

    public static function collection(): string
    {
        return 'kits';
    }

    public static function intro(): string
    {
        return 'Shown on /kits and the schools page. Prices here override the printed catalogue on the live site; keep them in step.';
    }

    public static function contentFields(): array
    {
        return [
            Fields::key('slug'),
            Fields::text('name', 'Name'),
            Fields::text('tagline', 'Tagline')->columnSpanFull(),
            Fields::text('badge', 'Card badge'),
            Toggle::make('isNew')->label('Marked NEW in the catalogue'),
            Fields::naira('price', 'Price'),
            Fields::naira('listPrice', 'List price')->helperText('Shown struck through. Must be above the price.'),
            Repeater::make('variants')
                ->label('Other configurations')
                ->schema([
                    TextInput::make('label')->required(),
                    Fields::naira('price', 'Price'),
                ])
                ->columns(2)
                ->defaultItems(0)
                ->columnSpanFull(),
            Fields::lines('contents', 'In the box', 3, 1),
            Fields::lines('builds', 'What you can build', 2, 1),
            Fields::text('level', 'Class levels')->helperText('e.g. JSS1 to JSS2'),
            CheckboxList::make('chapters')
                ->label('Robotics for Everyone chapters it supports')
                ->options(array_combine(range(1, 20), array_map(fn (int $n): string => "Ch. {$n}", range(1, 20))))
                ->columns(5)
                ->columnSpanFull(),
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListKit::route('/'),
            'create' => CreateKit::route('/create'),
            'edit' => EditKit::route('/{record}/edit'),
        ];
    }
}
