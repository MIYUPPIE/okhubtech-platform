# /nfc: custom NFC card orders

**Outcome it moves:** a customer can specify, price and submit an NFC card order
without a back-and-forth, and OKHub receives a print-ready PDF on WhatsApp.
Measure it by rows in the admin's **NFC orders** list (one per `NFC-` reference,
with its PDF and WhatsApp delivery status) against orders received on WhatsApp.

## Files

| File | Job |
|---|---|
| `lib/nfc.ts` | Catalogue, **all prices** (`PRICING`), `quote()`, order reference, validation, WhatsApp caption |
| `lib/nfc-design.ts` | Designer model and the canvas renderer (300 dpi), hit testing |
| `lib/nfc-pdf.ts` | Builds the PDF: spec, price, payment, artwork preview, then 1:1 artwork with crop marks |
| `lib/nfc-delivery.ts` | Posts the PDF to the Laravel API (`POST /api/v1/nfc-orders`), or falls back to share sheet / wa.me |
| `components/nfc/NfcOrderForm.tsx` | The 4-step page with the live price panel |
| `services/api` (`NfcOrderController`, `app/Nfc/`, admin **NFC orders**) | Stores every order and its PDF, holds the WhatsApp token, sends the PDF to OKHub's WhatsApp. Setup: [services/api/docs/nfc-orders.md](../../services/api/docs/nfc-orders.md) |
| `scripts/verify-nfc.mjs` (+ `.test.mjs`) | Gate: pricing, order, designer, wiring |

## Tap actions and chip memory

An order holds one or more tap actions, in order. Phones act on the first; the
rest are stored for apps that read the whole tag. `memoryReport()` in `lib/nfc.ts`
sizes the NDEF message exactly: record header (3 bytes, 6 from a 256-byte payload),
type, payload, URI prefix compression (`https://` is one byte), UTF-8 text with a
3-byte language header, vCard 3.0 for contacts, the Wi-Fi Simple Configuration
payload for Wi-Fi, then the tag's TLV wrapper (3 bytes, 5 from a 255-byte message).
Capacity is 144 / 504 / 888 bytes for NTAG213 / 215 / 216, framing included.
"Something else" is programmed by hand and counts as 0 bytes.

The page shows a live meter, offers a one-click chip upgrade with the price
difference, and `validateOrder()` refuses an order that does not fit, naming the
chip that does. The PDF lists each item with its bytes.

## Delivery, finish and the magnetic stripe

- Delivery is not priced. The total excludes it, the page and PDF say "to be
  confirmed", and OKHub tells the customer the fee (within or outside Ibadan)
  before they pay. Pickup in Ibadan is final. Wording lives in `DELIVERY_TIME`,
  `DELIVERY_BACKORDER` and `DELIVERY_FEE_NOTE` in `lib/nfc.ts`: 2-5 working days,
  or 15-21 days after payment if the product is not available.
- Finish options were removed.
- Extras are limited by form (`EXTRAS[].forms`): magnetic stripe on PVC cards only,
  punched hole on card bodies only. The stripe needs digits to encode (Track 2: up
  to 37), and the back preview shows the stripe area (ISO 7811: 12.7 mm wide, top
  edge 5.5 mm from the card top) so artwork stays off it.

## Changing prices

Edit `PRICING` in `lib/nfc.ts`. The page, PDF and gate follow. The gate rejects
fractional or negative prices and any change that makes a bigger order cost more
per card. Prices are per-form quantity breaks anchored to Nigerian listings seen in Nov 2026 (Quikprint metal N11,500 / N9,500 / N6,000 at 50 / 100 / 250+, Hazken printed PVC about N3,000 per 100, Jumia blank NFC about N500). Confirm them against your own costs.
Hand-computed expectations in `scripts/verify-nfc.mjs` (`checkQuotes`) will fail
when you change a price: update them to your new arithmetic.

## Choices worth knowing

- PDF money is `NGN 12,500`, not the naira sign: jsPDF's built-in fonts lack the glyph.
- Uploaded logos are shrunk to 1200 px before use so the PDF stays small.
- The header is full at 1280 px, so the page is linked from the footer only.
