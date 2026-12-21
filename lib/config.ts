// Restaurant-wide settings.
// Orders open WhatsApp with the message pre-filled for `whatsappNumber`.

export const RESTAURANT = {
  name: "Signature Lounge",
  tagline: "Where business meets leisure",
  // Number that receives orders and is shown to customers (country code + number, digits only).
  whatsappNumber: "918780637172",
  displayPhone: "+91 87806 37172",
  // Set to false if you do not deliver — the checkout will only offer Dine-in / Takeaway.
  enableDelivery: true,
  parcelNote: "Parcel charges extra — we'll confirm the total on WhatsApp.",
} as const;
