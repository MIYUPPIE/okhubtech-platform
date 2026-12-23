<?php

declare(strict_types=1);

namespace App\Filament\Resources\NfcPage\Pages;

use App\Filament\Content\Pages\EditContent;
use App\Filament\Resources\NfcPage\NfcPageResource;

final class EditNfcPage extends EditContent
{
    protected static string $resource = NfcPageResource::class;
}
