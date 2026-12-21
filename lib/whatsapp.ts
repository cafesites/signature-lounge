import { RESTAURANT } from "./config";
import { rupee } from "./menu";

export type CartLine = {
  key: string;
  itemId: string;
  name: string;
  /** Category short label, keeps duplicate names (e.g. "Manchurian") unambiguous. */
  cat: string;
  /** Chosen price option label for "10/20" items. */
  option?: string;
  price: number;
  qty: number;
};

export type OrderType = "dine-in" | "takeaway" | "delivery";

export type Customer = {
  name: string;
  type: OrderType;
  table: string;
  address: string;
  notes: string;
};

export const ORDER_TYPE_LABEL: Record<OrderType, string> = {
  "dine-in": "Dine-in",
  takeaway: "Takeaway",
  delivery: "Delivery",
};

export const cartTotal = (lines: CartLine[]) => lines.reduce((s, l) => s + l.price * l.qty, 0);
export const cartCount = (lines: CartLine[]) => lines.reduce((s, l) => s + l.qty, 0);

/** Short, human-friendly order reference the kitchen can quote back to the customer. */
export function makeOrderId(): string {
  const t = Date.now().toString(36).toUpperCase().slice(-4);
  const r = Math.floor(Math.random() * 36 * 36).toString(36).toUpperCase().padStart(2, "0");
  return `SL-${t}${r}`;
}

export function buildOrderMessage(orderId: string, lines: CartLine[], c: Customer): string {
  const parts: string[] = [];
  parts.push(`*🧾 New Order — ${RESTAURANT.name}*`);
  parts.push(`Order ID: *${orderId}*`);
  parts.push("");
  parts.push(`👤 Name: ${c.name.trim()}`);
  parts.push(`📦 Type: ${ORDER_TYPE_LABEL[c.type]}`);
  if (c.type === "dine-in" && c.table.trim()) parts.push(`🪑 Table: ${c.table.trim()}`);
  if (c.type === "delivery") parts.push(`📍 Address: ${c.address.trim()}`);
  parts.push("");
  parts.push("*Items*");
  lines.forEach((l, i) => {
    const label = `${l.name}${l.option ? ` [${l.option}]` : ""} (${l.cat})`;
    parts.push(`${i + 1}. ${label} × ${l.qty} = ${rupee(l.price * l.qty)}`);
  });
  parts.push("");
  parts.push(`*Total: ${rupee(cartTotal(lines))}*`);
  if (c.type !== "dine-in") parts.push("_+ parcel charges extra (please confirm)_");
  if (c.notes.trim()) {
    parts.push("");
    parts.push(`📝 Notes: ${c.notes.trim()}`);
  }
  parts.push("");
  parts.push("_Placed via website_");
  return parts.join("\n");
}

/** Link that opens WhatsApp with the order already typed into a chat with the restaurant. */
export const whatsappUrl = (message: string) =>
  `https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(message)}`;
