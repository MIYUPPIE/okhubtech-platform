<?php

declare(strict_types=1);

namespace App\Filament\Resources\Practices;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use App\Filament\Resources\Practices\Pages\CreatePractice;
use App\Filament\Resources\Practices\Pages\EditPractice;
use App\Filament\Resources\Practices\Pages\ListPractice;
use BackedEnum;
use Filament\Support\Icons\Heroicon;

final class PracticeResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBriefcase;

    protected static ?int $navigationSort = 3;

    protected static ?string $slug = 'content/practices';

    public static function collection(): string
    {
        return 'practices';
    }

    public static function intro(): string
    {
        return 'The four /services practice pages. Every product named must exist; every portfolio title must match its page.';
    }

    public static function contentFields(): array
    {
        return [
            Section::make('Page')
                ->columns(2)
                ->columnSpanFull()
                ->schema([
                    Fields::key('id', 'Id'),
                    TextInput::make('path')->disabled()->dehydrated()->required(),
                    Fields::text('title', 'Title')->helperText('Page title and name in the services list.'),
                    Fields::text('ogSlug', 'Share card')->disabled()->dehydrated(),
                    Fields::paragraph('description', 'Search description', rows: 2)
                        ->minLength(70)
                        ->maxLength(160)
                        ->helperText('70 to 160 characters. No percentages, "N+" figures or claims we cannot show.'),
                    Fields::text('headline', 'Headline')->columnSpanFull(),
                    Fields::paragraph('intro', 'Introduction'),
                    Fields::tags('serviceType', 'Service types (search engines)', 1),
                    Fields::paragraph('enquiry', 'WhatsApp enquiry text', rows: 2),
                ]),
            Repeater::make('groups')
                ->label('Work, grouped')
                ->schema([
                    Fields::key('slug')->disabled(false),
                    Fields::text('title', 'Title'),
                    Fields::paragraph('summary', 'Summary', rows: 2),
                    Repeater::make('work')
                        ->schema([
                            Select::make('kind')->options(['product' => 'Product', 'portfolio' => 'Portfolio case study'])->required()->live(),
                            TextInput::make('slug')->required()->helperText('The product or portfolio page slug.'),
                            TextInput::make('title')->required()->visible(fn (Get $get): bool => $get('kind') === 'portfolio')
                                ->helperText('Exactly the title the portfolio page uses.'),
                            TextInput::make('image')->visible(fn (Get $get): bool => $get('kind') === 'portfolio')
                                ->helperText('A file under public/, e.g. /media/portfolio/x.webp'),
                            TextInput::make('technique')->visible(fn (Get $get): bool => $get('kind') === 'portfolio'),
                            TextInput::make('summary')->visible(fn (Get $get): bool => $get('kind') === 'portfolio')->columnSpanFull(),
                        ])
                        ->columns(2)
                        ->collapsible()
                        ->itemLabel(fn (array $state): ?string => isset($state['slug']) ? ($state['kind'] ?? '').': '.$state['slug'] : null)
                        ->columnSpanFull(),
                ])
                ->columns(2)
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
            Fields::text('stepsTitle', 'How we work: heading')->columnSpanFull(),
            Repeater::make('steps')
                ->label('How we work: steps')
                ->schema([TextInput::make('title')->required(), TextInput::make('detail')->required()])
                ->columns(2)
                ->minItems(3)
                ->columnSpanFull(),
            Repeater::make('stack')
                ->label('What we work with')
                ->schema([TextInput::make('label')->required(), TextInput::make('value')->required()])
                ->columns(2)
                ->defaultItems(0)
                ->columnSpanFull(),
            Fields::links('learn', 'Where next'),
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListPractice::route('/'),
            'create' => CreatePractice::route('/create'),
            'edit' => EditPractice::route('/{record}/edit'),
        ];
    }
}
