<?php

declare(strict_types=1);

namespace App\Filament\Resources\NfcPage\Pages;

use App\Filament\Content\Pages\CreateContent;
use App\Filament\Resources\NfcPage\NfcPageResource;

final class CreateNfcPage extends CreateContent
{
    protected static string $resource = NfcPageResource::class;
}
