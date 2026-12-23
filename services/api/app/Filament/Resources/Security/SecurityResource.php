<?php

declare(strict_types=1);

namespace App\Filament\Resources\Security;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use App\Filament\Resources\Security\Pages\CreateSecurity;
use App\Filament\Resources\Security\Pages\EditSecurity;
use App\Filament\Resources\Security\Pages\ListSecurity;
use BackedEnum;
use Filament\Support\Icons\Heroicon;

final class SecurityResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedShieldCheck;

    protected static ?int $navigationSort = 4;

    protected static ?string $slug = 'content/security';

    public static function collection(): string
    {
        return 'security';
    }

    public static function intro(): string
    {
        return 'The /services/cctv-surveillance page. No prices, brand names, dealer, certification or warranty claims, emails or phone numbers.';
    }

    public static function contentFields(): array
    {
        return [
            Repeater::make('SECURITY_TRACKS')
                ->label('Tracks')
                ->schema([
                    Select::make('id')->options(['training' => 'Training', 'purchase' => 'Purchase', 'installation' => 'Installation'])->required(),
                    Fields::text('title', 'Title'),
                    Fields::text('tagline', 'Tagline')->columnSpanFull(),
                    Fields::paragraph('summary', 'Summary'),
                    Fields::lines('points', 'Points', 3, 1),
                    Fields::paragraph('enquiry', 'WhatsApp enquiry text', rows: 2),
                ])
                ->columns(2)
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
            Repeater::make('COURSES')
                ->label('Courses')
                ->schema([
                    Fields::key('slug')->disabled(false),
                    Fields::text('title', 'Title'),
                    Fields::text('audience', 'Who it is for')->columnSpanFull(),
                    Fields::lines('modules', 'Modules', 5, 1),
                    Fields::paragraph('outcome', 'What a trainee can do at the end', rows: 2),
                ])
                ->columns(2)
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
            Repeater::make('EQUIPMENT')
                ->label('Equipment we supply')
                ->schema([
                    Fields::key('slug')->disabled(false),
                    Fields::text('title', 'Title'),
                    Fields::lines('items', 'Items', 2, 1),
                ])
                ->columns(2)
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
            Repeater::make('INSTALL_STEPS')
                ->label('Installation steps')
                ->schema([TextInput::make('title')->required(), TextInput::make('detail')->required()->columnSpanFull()])
                ->minItems(4)
                ->collapsible()
                ->itemLabel(fn (array $state): ?string => $state['title'] ?? null)
                ->columnSpanFull(),
            Fields::lines('QUOTE_CHECKLIST', 'What to send for a quote', 5, 1),
            Fields::links('RELATED', 'Related pages'),
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListSecurity::route('/'),
            'create' => CreateSecurity::route('/create'),
            'edit' => EditSecurity::route('/{record}/edit'),
        ];
    }
}
