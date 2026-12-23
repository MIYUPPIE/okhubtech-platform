<?php

declare(strict_types=1);

namespace App\Filament\Resources\SiteContact;

use App\Filament\Content\ContentResource;
use App\Filament\Content\Fields;
use App\Filament\Resources\SiteContact\Pages\CreateSiteContact;
use App\Filament\Resources\SiteContact\Pages\EditSiteContact;
use App\Filament\Resources\SiteContact\Pages\ListSiteContact;
use BackedEnum;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Section;
use Filament\Support\Icons\Heroicon;

/**
 * The phone number, email address, office, social pages and bank details
 * every page of the site shows (lib/contact.ts on the site). Applied when the
 * site is next built, not live: they sit in every page, the footer, the
 * search engines' business data and the NFC order PDF.
 */
final class SiteContactResource extends ContentResource
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedPhone;

    protected static ?int $navigationSort = 9;

    protected static ?string $slug = 'content/site';

    public static function collection(): string
    {
        return 'site';
    }

    public static function intro(): string
    {
        return 'The contact details on every page: header, footer, /contact, WhatsApp buttons, search engines\' business data, the NFC order PDF. They change on the next site build, not within a minute. Check each one by hand before saving: a wrong number sends every enquiry to a stranger.';
    }

    public static function contentFields(): array
    {
        return [
            Section::make('Reaching us')
                ->columns(2)
                ->columnSpanFull()
                ->schema([
                    TextInput::make('email')->label('Email address')->required()->email()->maxLength(255)
                        ->helperText('The one inbox someone reads.'),
                    TextInput::make('phoneE164')->label('Phone, as dialled')->required()->regex('/^\+[1-9]\d{7,14}$/')
                        ->helperText('Country code first, no spaces: +2349069958990. Also the WhatsApp number.'),
                    TextInput::make('phoneDisplay')->label('Phone, as shown')->required()->regex('/^\+?[\d ]{8,20}$/')
                        ->helperText('The same number grouped for reading: +234 906 995 8990.'),
                    Fields::text('location', 'Address')->minLength(5),
                    Fields::text('locationShort', 'Short address')->helperText('For tight spaces, e.g. Ibadan, Nigeria'),
                    TextInput::make('facebook')->label('Facebook page')->required()->regex('/^https:\/\/www\.facebook\.com\/[A-Za-z0-9.]+$/')
                        ->helperText('https://www.facebook.com/okhubtech'),
                    TextInput::make('instagram')->label('Instagram profile')->required()->regex('/^https:\/\/www\.instagram\.com\/[A-Za-z0-9._]+$/')
                        ->helperText('https://www.instagram.com/okhubtech'),
                ]),
            Section::make('Bank transfer')
                ->statePath('bank')
                ->columns(3)
                ->columnSpanFull()
                ->schema([
                    Fields::text('name', 'Bank'),
                    Fields::text('accountName', 'Account name')->helperText('Exactly as the bank has it: payers match it before they send.'),
                    TextInput::make('accountNumber')->label('Account number')->required()->regex('/^\d{10}$/')->helperText('Ten digits.'),
                ]),
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListSiteContact::route('/'),
            'create' => CreateSiteContact::route('/create'),
            'edit' => EditSiteContact::route('/{record}/edit'),
        ];
    }
}
