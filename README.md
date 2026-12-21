# Signature Lounge — online menu & WhatsApp ordering

    npm install
    npm run dev      # http://localhost:3000
    npm run build && npm start

- **Number that receives orders:** `lib/config.ts` → `whatsappNumber` (currently +91 87806 37172).
  "Place order" opens WhatsApp with the full order pre-filled; the customer taps send.
- **Menu & prices:** `lib/menu.ts`.
- **Food photos:** `public/menu/<item-id>.jpg` (ids in `MENU-PHOTOS.md`). Replace any photo with your own shot of the dish
  (same filename) and rebuild. Items without a photo show an emoji tile. Current photos are openly licensed
  (Wikimedia Commons) and credited at `/credits` — if you replace them all with your own, remove `app/credits`.
- **Delivery option:** `enableDelivery` in `lib/config.ts`.
