<?php

declare(strict_types=1);

namespace App\Filament\Resources\NfcPage;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use App\Filament\Content\PageFields;
use App\Filament\Resources\NfcPage\Pages\CreateNfcPage;
use App\Filament\Resources\NfcPage\Pages\EditNfcPage;
use App\Filament\Resources\NfcPage\Pages\ListNfcPage;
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
 * The /nfc page: its copy, the card list and every price the designer,
 * the order PDF and the WhatsApp message use.
 *
 * Which cards, chips and extras exist is fixed (their sizes, chip memory and
 * which card takes which extra are wired into the designer), so those lists
 * can be reworded and reordered but not added to or emptied.
 */
final class NfcPageResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCreditCard;

    protected static ?int $navigationSort = 7;

    protected static ?string $slug = 'content/nfc';

    public const FORMS = ['pvc-card' => 'PVC card', 'wood-card' => 'Wooden card', 'metal-card' => 'Metal card', 'keyfob' => 'Key fob', 'sticker' => 'Round sticker', 'wristband' => 'Wristband'];

    public const CHIPS = ['ntag213' => 'NTAG213 (144 bytes)', 'ntag215' => 'NTAG215 (504 bytes)', 'ntag216' => 'NTAG216 (888 bytes)'];

    public const EXTRAS = ['serial' => 'Printed serial numbers', 'hole' => 'Punched hole', 'magstripe' => 'Magnetic stripe'];

    public static function collection(): string
    {
        return 'nfc';
    }

    public static function intro(): string
    {
        return 'The /nfc page. Prices are whole naira; each card\'s price breaks start at 1 unit and never go up as the quantity grows. A price change shows on the live page within a minute, and the order PDF always uses the same prices the customer saw. Never type a price into the copy.';
    }

    public static function contentFields(): array
    {
        return [
            Tabs::make('Sections')
                ->tabs([
                    Tab::make('Page')->schema([self::hero(), PageFields::seo()]),
                    Tab::make('Cards')->schema([self::forms()]),
                    Tab::make('Chips and extras')->schema([self::chips(), self::extras()]),
                    Tab::make('Prices')->schema([self::pricing()]),
                ])
                ->persistTabInQueryString()
                ->columnSpanFull(),
        ];
    }

    private static function hero(): Group
    {
        return Group::make([
            Fields::text('eyebrow', 'Line above the headline'),
            Fields::text('cta', 'Button text'),
            Fields::text('title', 'Headline')->columnSpanFull(),
            Fields::paragraph('intro', 'Intro'),
            Repeater::make('steps')
                ->label('Numbered steps')
                ->schema([
                    Select::make('icon')->label('Icon')->options(['tag' => 'Tag', 'palette' => 'Palette', 'zap' => 'Lightning', 'file' => 'Document'])->required(),
                    Fields::text('label', 'Text'),
                ])
                ->columns(2)
                ->minItems(1)
                ->maxItems(6)
                ->reorderable()
                ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
                ->columnSpanFull(),
        ])->statePath('hero')->columns(2);
    }

    /** A fixed list: reword and reorder, never add or remove. */
    private static function fixedList(string $name, string $label, array $options, array $fields): Repeater
    {
        return Repeater::make($name)
            ->label($label)
            ->schema([
                Select::make('id')->label('Which')->options($options)->required()->disabled()->dehydrated(),
                ...$fields,
            ])
            ->columns(2)
            ->addable(false)
            ->deletable(false)
            ->reorderable()
            ->collapsible()
            ->itemLabel(fn (array $state): ?string => $state['label'] ?? ($options[$state['id'] ?? ''] ?? null))
            ->columnSpanFull();
    }

    private static function forms(): Repeater
    {
        return self::fixedList('forms', 'Cards, in the order the page lists them', self::FORMS, [
            Fields::text('label', 'Name'),
            TextInput::make('minQty')->label('Minimum order (units)')->required()->integer()->minValue(1),
            Fields::paragraph('blurb', 'One line about it', rows: 2),
        ]);
    }

    private static function chips(): Repeater
    {
        return self::fixedList('chips', 'Chips (name and memory are fixed)', self::CHIPS, [
            Fields::paragraph('blurb', 'One line about it', rows: 2),
        ]);
    }

    private static function extras(): Repeater
    {
        return self::fixedList('extras', 'Extras (which cards can take each is fixed)', self::EXTRAS, [
            Fields::text('label', 'Name'),
            Fields::paragraph('blurb', 'One line about it', rows: 2),
        ]);
    }

    private static function pricing(): Group
    {
        $breaks = [];
        foreach (self::FORMS as $id => $label) {
            $breaks[] = Repeater::make($id)
                ->label("{$label}: price per card by quantity")
                ->schema([
                    TextInput::make('minQty')->label('From (units)')->required()->integer()->minValue(1),
                    PageFields::naira('unit', 'Per card', min: 1),
                ])
                ->columns(2)
                ->minItems(1)
                ->reorderable(false)
                ->addActionLabel('Add a price break')
                ->helperText('The first row starts at 1 unit. Each row is a bigger quantity at the same or a lower price.')
                ->columnSpan(1);
        }

        return Group::make([
            Section::make('Price breaks')
                ->statePath('breaks')
                ->schema($breaks)
                ->columns(2),
            Section::make('Chip, per card')
                ->statePath('chip')
                ->schema(array_map(fn (string $id, string $label) => PageFields::naira($id, $label), array_keys(self::CHIPS), self::CHIPS))
                ->columns(3),
            Section::make('Extras, per card')
                ->statePath('extra')
                ->schema(array_map(fn (string $id, string $label) => PageFields::naira($id, $label), array_keys(self::EXTRAS), self::EXTRAS))
                ->columns(3),
            Section::make('Other charges')
                ->schema([
                    PageFields::naira('doubleSided', 'Printing the back too, per card'),
                    PageFields::naira('designService', 'OKHub designs the artwork, one-off'),
                    PageFields::naira('setupFee', 'Print setup, one-off'),
                    TextInput::make('setupWaivedFrom')->label('No setup fee from (units)')->required()->integer()->minValue(1),
                ])
                ->columns(2),
        ])->statePath('pricing');
    }

    public static function getPages(): array
    {
        return [
            'index' => ListNfcPage::route('/'),
            'create' => CreateNfcPage::route('/create'),
            'edit' => EditNfcPage::route('/{record}/edit'),
        ];
    }
}
