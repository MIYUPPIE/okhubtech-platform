# NFC orders

Orders from `okhubtech.com/nfc` land here. The site builds the order PDF in
the browser and posts it to this API. The API stores the order and the PDF,
then sends the PDF to OKHub's WhatsApp through the WhatsApp Cloud API. This
replaced the separate Cloudflare Worker (`services/nfc-orders`), so there is one
backend and every order is in the admin, delivered or not.

**Outcome:** every NFC order is a row in `nfc_orders` with its PDF, listed in the
admin under **Inbox > NFC orders**, with its WhatsApp delivery status recorded
(`sent_to_whatsapp` with the WhatsApp message id, or `whatsapp_failed` with the
reason). Log lines: `nfc.stored`, `nfc.whatsapp_sent`, `nfc.whatsapp_failed`,
`nfc.duplicate`.

## Flow

1. Browser (`lib/nfc-delivery.ts`) posts the PDF to
   `${NEXT_PUBLIC_PHP_API_URL}/api/v1/nfc-orders`.
2. The API checks the request, stores the PDF on the private disk
   (`storage/app/private/nfc-orders/{ref}.pdf`) and the row (status `new`).
3. It uploads the PDF to WhatsApp (`/{phone-number-id}/media`) and sends it as a
   document with the caption to `WHATSAPP_ORDER_TO` (`/{phone-number-id}/messages`).
4. Sent: `200 {ok:true}`, status `sent_to_whatsapp`. Refused or not configured:
   the order is kept as `whatsapp_failed` and the reply is `502`, so the page
   falls back to the share sheet (phones) or a download plus a `wa.me` chat.
   The team can press **Resend to WhatsApp** in the admin.

## Contract

`POST /api/v1/nfc-orders`, `multipart/form-data`, throttled to 10 a minute per IP.

| Field | Rule |
|---|---|
| `ref` | `NFC-YYMMDD-XXXX`, `XXXX` from `23456789ABCDEFGHJKLMNPQRSTUVWXYZ` |
| `name` | 2+ characters after trimming, kept to 100 |
| `phone` | kept to 30 |
| `caption` | text sent with the document, kept to 1000 (WhatsApp allows 1024), CRLF becomes LF |
| `website` | honeypot: must be empty. Filled in: `200 {ok:true}`, nothing stored or sent |
| `pdf` | at most 8 MB, must start with `%PDF-` |

| Reply | When |
|---|---|
| `200 {"ok":true}` | stored and sent, a repeat of an order already sent, or the honeypot |
| `400 {"ok":false,"error":"bad ref" \| "bad name" \| "pdf missing"}` | bad field |
| `413 {"ok":false,"error":"too large" \| "pdf too large"}` | body or PDF over the limit |
| `415 {"ok":false,"error":"not a pdf"}` | PDF magic bytes missing |
| `403 {"ok":false,"error":"origin"}` | `Origin` missing or not in `CORS_ALLOWED_ORIGINS` |
| `502 {"ok":false,"error":"delivery"}` | stored, but WhatsApp refused or is not configured |
| `405`, `429` | wrong method, too many requests |

A repeat of a `ref` never creates a second row and keeps the first PDF. It is
sent again only while the order is `new` or `whatsapp_failed`.

`scripts/verify-nfc.mjs` (in the site's `npm test` and build) fails if the
browser and `NfcOrderController` stop agreeing on the route or field names.

## Environment

| Variable | Default | |
|---|---|---|
| `WHATSAPP_TOKEN` | empty | Permanent system-user access token with `whatsapp_business_messaging`. Secret. |
| `WHATSAPP_PHONE_NUMBER_ID` | empty | Phone number ID of the sending number (not the phone number) |
| `WHATSAPP_ORDER_TO` | `2349069958990` | Who receives the PDFs, digits only, international format |
| `WHATSAPP_GRAPH_VERSION` | `v21.0` | Graph API version |
| `WHATSAPP_TIMEOUT` | `30` | Seconds per Graph call |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000` | Must list the site, e.g. `https://okhubtech.com,https://www.okhubtech.com` |

With `WHATSAPP_TOKEN` or `WHATSAPP_PHONE_NUMBER_ID` empty, orders are stored
and marked `whatsapp_failed` ("not configured"), and customers get the hand-off.

PHP must accept the upload: `upload_max_filesize` and `post_max_size` of at
least `10M` (cPanel > MultiPHP INI Editor). Below that, large PDFs get `413`.

## One-time WhatsApp setup (yours to run)

1. Meta Business: create a WhatsApp Business app, add a sending phone number,
   note its **Phone number ID**, and create a **permanent system-user access
   token** with `whatsapp_business_messaging`.
2. On the server, in `services/api/.env`:
   ```
   WHATSAPP_TOKEN=...
   WHATSAPP_PHONE_NUMBER_ID=...
   WHATSAPP_ORDER_TO=2349069958990
   ```
   then `php artisan migrate --force && php artisan config:cache`.
3. Build the site with `NEXT_PUBLIC_PHP_API_URL=https://api.okhubtech.com` and
   re-upload it (`npm run deploy:pack`). The page posts orders there.
4. Check: place a test order on `/nfc`. It appears in the admin under
   **NFC orders** as `Sent to WhatsApp` and the PDF arrives on WhatsApp.

## The 24 hour rule (read this)

WhatsApp only lets a business send a free-form message, a PDF included, to a
person who messaged that business number in the last 24 hours. The recipient is
`WHATSAPP_ORDER_TO`. So: send any message to the sending number from that
WhatsApp now and then, or sends fail with `(#131047) Re-engagement message`
(shown on the order in the admin), the customer gets the hand-off, and you
press **Resend to WhatsApp** after messaging the number. Removing the limit
means registering an approved template with a document header, which is a
Meta approval, not code.

## Admin

**Inbox > NFC orders** (admins and editors): reference, customer, phone,
status, received; filter by status; **PDF** downloads the order PDF (streamed
from the private disk, only inside the signed-in panel); **Resend to WhatsApp**
for `new` and `whatsapp_failed` orders; **Update status** sets
`in_production`, `delivered`, `cancelled` and private notes. Orders cannot be
created by hand.

## Tests

`php artisan test --filter=NfcOrder`: the Worker's contract case by case
(happy path, origin, honeypot, every 4xx, caption cap, CRLF, both WhatsApp
failure modes), storage, not configured, idempotent repeats, token scrubbing,
and the admin (access, filter, PDF download, resend, status).
