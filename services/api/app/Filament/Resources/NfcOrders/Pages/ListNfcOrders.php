<?php

declare(strict_types=1);

namespace App\Filament\Resources\NfcOrders\Pages;

use App\Filament\Resources\NfcOrders\NfcOrderResource;
use Filament\Resources\Pages\ListRecords;

final class ListNfcOrders extends ListRecords
{
    protected static string $resource = NfcOrderResource::class;
}
