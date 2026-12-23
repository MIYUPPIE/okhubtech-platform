<?php

return [
    /*
    | The content contract this API enforces. Generated from the site by
    | scripts/content/build-contract.mjs; never edit by hand.
    */
    'content_contract_path' => env('CONTENT_CONTRACT_PATH', resource_path('contracts/content')),

    /*
    | Seed data for the content collections: the site's lib/*.ts as of the
    | last contract build. Used by `php artisan okhub:content-import`.
    */
    'content_seed_path' => env('CONTENT_SEED_PATH', database_path('content')),

    /*
    | Where a new contact message is announced. Leave empty to only store it.
    */
    'notify_email' => env('OKHUB_NOTIFY_EMAIL', 'info@okhubtech.com'),

    /*
    | The public site, for links in emails and the admin.
    */
    'site_url' => rtrim((string) env('OKHUB_SITE_URL', 'https://okhubtech.com'), '/'),
];
