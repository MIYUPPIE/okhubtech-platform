<?php

declare(strict_types=1);

namespace App\Filament\Resources\NfcPage\Pages;

use App\Filament\Content\Pages\ListContent;
use App\Filament\Resources\NfcPage\NfcPageResource;

final class ListNfcPage extends ListContent
{
    protected static string $resource = NfcPageResource::class;
}
