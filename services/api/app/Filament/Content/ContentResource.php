<?php

declare(strict_types=1);

namespace App\Filament\Content;

use App\Content\ContentRegistry;
use App\Filament\Content\RelationManagers\RevisionsRelationManager;
use App\Models\ContentEntry;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Group;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use UnitEnum;

/**
 * One admin section per content collection. Subclasses name the collection
 * and describe its fields; saving, validation, history and permissions are
 * shared and live here and in Pages/.
 *
 * Every field sits under `data.`, the JSON the public API serves.
 */
abstract class ContentResource extends Resource
{
    protected static ?string $model = ContentEntry::class;

    protected static string|UnitEnum|null $navigationGroup = 'Site content';

    protected static ?string $recordTitleAttribute = 'title';

    /** The registry name, e.g. "products". */
    abstract public static function collection(): string;

    /**
     * Fields for one item, relative to `data`.
     *
     * @return array<int, \Filament\Schemas\Components\Component|\Filament\Forms\Components\Field>
     */
    abstract public static function contentFields(): array;

    /** One line of help above the form: what this content is and where it shows. */
    public static function intro(): string
    {
        return '';
    }

    public static function registry(): ContentRegistry
    {
        return app(ContentRegistry::class);
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->where('collection', static::collection());
    }

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->columns(1)
            ->components([
                Section::make('On the website')
                    ->description(static::intro())
                    ->schema([
                        Toggle::make('published')
                            ->label('Published')
                            ->helperText('Hidden entries stay here but disappear from the site within a minute.')
                            ->default(true),
                    ]),
                Group::make(static::contentFields())
                    ->statePath('data')
                    ->columns(2),
            ]);
    }

    public static function table(Table $table): Table
    {
        $isDocument = static::registry()->isDocument(static::collection());

        return $table
            ->columns([
                TextColumn::make('title')->searchable()->weight('medium'),
                TextColumn::make('key')
                    ->label(static::registry()->keyField(static::collection()) ?? 'Key')
                    ->searchable()
                    ->color('gray')
                    ->visible(! $isDocument),
                IconColumn::make('published')->boolean(),
                TextColumn::make('revision')->label('Rev.')->alignEnd()->color('gray'),
                TextColumn::make('editor.name')->label('Last edited by')->placeholder('Seed import'),
                TextColumn::make('updated_at')->label('Updated')->since()->sortable(),
            ])
            ->defaultSort('position')
            ->reorderable($isDocument ? null : 'position')
            ->filters([
                TernaryFilter::make('published'),
            ])
            ->recordActions([
                EditAction::make(),
            ])
            ->paginated(false);
    }

    public static function getRelations(): array
    {
        return [RevisionsRelationManager::class];
    }

    public static function canCreate(): bool
    {
        return static::registry()->isCreatable(static::collection());
    }

    public static function canDelete(Model $record): bool
    {
        return static::registry()->isCreatable(static::collection());
    }

    public static function canDeleteAny(): bool
    {
        return static::canCreate();
    }

    public static function getNavigationLabel(): string
    {
        return static::registry()->label(static::collection());
    }

    public static function getPluralModelLabel(): string
    {
        return static::registry()->label(static::collection());
    }
}
