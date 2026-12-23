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
    | Where a new order or enquiry (a lead) is announced. Falls back to the
    | contact address. Leave both empty to only store leads.
    */
    'leads_email' => env('OKHUB_LEADS_EMAIL', env('OKHUB_NOTIFY_EMAIL', 'info@okhubtech.com')),

    /*
    | The lead contract: fields and limits of POST /api/v1/leads. A copy of
    | the site's contracts/leads/; scripts/verify-leads.mjs keeps them equal.
    */
    'leads_contract_path' => env('LEADS_CONTRACT_PATH', resource_path('contracts/leads/lead.schema.json')),

    /*
    | The school discount on kit orders, counted across the whole order,
    | largest tier first. Mirrors DISCOUNT_TIERS in the site's lib/kits.ts;
    | scripts/verify-leads.mjs fails the site build if they differ.
    */
    'kit_discount_tiers' => [
        ['min_qty' => 10, 'rate' => 0.1],
        ['min_qty' => 5, 'rate' => 0.05],
    ],

    /*
    | The public site, for links in emails and the admin.
    */
    'site_url' => rtrim((string) env('OKHUB_SITE_URL', 'https://okhubtech.com'), '/'),

    /*
    | WhatsApp Cloud API, for NFC orders (app/Nfc). The token never leaves the
    | server. Leave token or phone_number_id empty to only store orders: the
    | site then falls back to the share sheet / wa.me hand-off.
    | Setup: docs/nfc-orders.md.
    */
    'whatsapp' => [
        'token' => (string) env('WHATSAPP_TOKEN', ''),
        'phone_number_id' => (string) env('WHATSAPP_PHONE_NUMBER_ID', ''),
        // Digits only, international format: who receives the order PDFs.
        'to' => (string) env('WHATSAPP_ORDER_TO', '2349069958990'),
        'graph_version' => (string) env('WHATSAPP_GRAPH_VERSION', 'v21.0'),
        'timeout' => (int) env('WHATSAPP_TIMEOUT', 30),
    ],
];
