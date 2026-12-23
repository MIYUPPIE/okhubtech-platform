<?php

declare(strict_types=1);

namespace App\Filament\Content;

use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;

/** Field builders shared by the content resources, so every form behaves the same way. */
final class Fields
{
    /**
     * The entry's key. Set once: the site's URLs, photos and cross-references
     * point at it, so it is locked after creation.
     */
    public static function key(string $name = 'slug', string $label = 'Slug'): TextInput
    {
        return TextInput::make($name)
            ->label($label)
            ->required()
            ->maxLength(128)
            ->regex('/^[a-z0-9]+(?:-[a-z0-9]+)*$/')
            ->helperText('Lowercase words joined by hyphens. Cannot be changed after saving.')
            ->disabled(fn (string $operation): bool => $operation === 'edit')
            ->dehydrated();
    }

    public static function text(string $name, string $label, bool $required = true): TextInput
    {
        return TextInput::make($name)->label($label)->required($required)->maxLength(255);
    }

    public static function paragraph(string $name, string $label, bool $required = true, int $rows = 3): Textarea
    {
        return Textarea::make($name)->label($label)->required($required)->rows($rows)->columnSpanFull();
    }

    /** A list of sentences, one box each, reorderable. */
    public static function lines(string $name, string $label, int $min = 0, int $rows = 2): Repeater
    {
        return Repeater::make($name)
            ->label($label)
            ->simple(Textarea::make('value')->required()->rows($rows))
            ->minItems($min)
            ->reorderable()
            ->addActionLabel('Add line')
            ->defaultItems(0)
            ->columnSpanFull();
    }

    /** Short labels such as a tech stack. */
    public static function tags(string $name, string $label, int $min = 0): TagsInput
    {
        $field = TagsInput::make($name)->label($label)->reorderable()->columnSpanFull();
        if ($min > 0) {
            $field->required()->nestedRecursiveRules(['min:1'])->rules(["array", "min:{$min}"]);
        }

        return $field;
    }

    /** Internal links: a label, a path on this site and a line of detail. */
    public static function links(string $name, string $label, bool $withDetail = true): Repeater
    {
        $schema = [
            TextInput::make('label')->required(),
            TextInput::make('href')
                ->label('Link')
                ->required()
                ->startsWith('/')
                ->helperText('A page on okhubtech.com, e.g. /bootcamp'),
        ];
        if ($withDetail) {
            $schema[] = TextInput::make('detail')->required()->columnSpanFull();
        }

        return Repeater::make($name)
            ->label($label)
            ->schema($schema)
            ->columns(2)
            ->reorderable()
            ->collapsible()
            ->itemLabel(fn (array $state): ?string => $state['label'] ?? null)
            ->defaultItems(0)
            ->columnSpanFull();
    }

    public static function naira(string $name, string $label): TextInput
    {
        return TextInput::make($name)
            ->label($label)
            ->required()
            ->integer()
            ->minValue(1)
            ->prefix('₦');
    }
}
