<?php

declare(strict_types=1);

namespace App\Filament\Content;

use App\Content\ContentRegistry;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;

/**
 * Pieces the page documents (/nfc, /bootcamp, /schools, /studio) share:
 * the search box, an internal link, the token list under a box, and a
 * whole-naira price that may be zero.
 */
final class PageFields
{
    /** "Can use: {cohortName}, {BuildCount}, ..." for a collection's tokens. */
    public static function tokenHelp(string $collection): string
    {
        $tokens = app(ContentRegistry::class)->tokens($collection);

        return $tokens === [] ? 'No {values} on this page: type the words.' : 'Can use: {'.implode('}, {', $tokens).'}';
    }

    public static function seo(bool $withTitle = true, ?string $help = null): Group
    {
        $fields = [];
        if ($withTitle) {
            $fields[] = TextInput::make('title')->label('Page title (browser tab and search results)')->required()->minLength(5)->maxLength(60);
        }
        $fields[] = Textarea::make('description')->label('Description in search results')->required()->minLength(70)->maxLength(160)->rows(3)
            ->helperText('70 to 160 characters. Takes effect on the next site build.'.($help !== null ? ' '.$help : ''));

        return Group::make($fields)->statePath('seo');
    }

    public static function link(string $name, string $label): Section
    {
        return Section::make($label)
            ->statePath($name)
            ->schema([
                Fields::text('label', 'Text')->minLength(2),
                Fields::text('href', 'Opens page')->startsWith('/')->helperText('A path on this site, e.g. /contact'),
            ])
            ->columns(2)
            ->columnSpan(1);
    }

    /** Whole naira, zero allowed. */
    public static function naira(string $name, string $label, int $min = 0): TextInput
    {
        return TextInput::make($name)->label($label)->required()->integer()->minValue($min)->prefix('₦');
    }
}
