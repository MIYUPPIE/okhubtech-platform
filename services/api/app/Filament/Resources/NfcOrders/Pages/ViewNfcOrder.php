<?php

declare(strict_types=1);

namespace App\Filament\Resources\NfcOrders\Pages;

use App\Filament\Resources\NfcOrders\NfcOrderResource;
use Filament\Resources\Pages\ViewRecord;

final class ViewNfcOrder extends ViewRecord
{
    protected static string $resource = NfcOrderResource::class;

    protected function getHeaderActions(): array
    {
        return [
            NfcOrderResource::downloadAction(),
            NfcOrderResource::resendAction(),
            NfcOrderResource::updateAction(),
        ];
    }
}
