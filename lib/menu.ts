// Menu data transcribed 1:1 from the printed Signature Lounge menu.
// Names and prices are exactly as printed. `emoji` / `badge` are decorative only.
// To add real photos later, add an `image: "/menu/xyz.jpg"` field and render it in ItemCard.

export type PriceOption = { label: string; price: number };

export type MenuItem = {
  id: string;
  name: string;
  /** Single price. Omitted when the item has `options` or is not yet priced. */
  price?: number;
  /** For items printed as "10/20" on the menu. */
  options?: PriceOption[];
  emoji: string;
  badge?: string;
};

export type Category = {
  id: string;
  name: string;
  /** Short label used in cart / WhatsApp message so duplicate names stay unambiguous. */
  short: string;
  emoji: string;
  blurb: string;
  /** Tailwind-free accent (CSS colour) used for the card glow. */
  accent: string;
  /** Items without a printed price (e.g. Chocolates) are shown but ordered via chat. */
  priceOnRequest?: boolean;
  items: MenuItem[];
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const item = (cat: string, name: string, price: number, emoji: string, badge?: string): MenuItem => ({
  id: `${cat}-${slug(name)}`,
  name,
  price,
  emoji,
  badge,
});

// "10/20" beverages: customer picks the ₹10 or ₹20 option.
const drink = (name: string, emoji: string): MenuItem => ({
  id: `beverages-${slug(name)}`,
  name,
  options: [
    { label: "₹10", price: 10 },
    { label: "₹20", price: 20 },
  ],
  emoji,
});

export const CATEGORIES: Category[] = [
  {
    id: "veg-bites",
    name: "Veg. Bites",
    short: "Veg Bites",
    emoji: "🌽",
    blurb: "Crispy, cheesy, snackable.",
    accent: "#f2b84b",
    items: [
      item("veg-bites", "American Boiled Corn", 80, "🌽"),
      item("veg-bites", "American Cheese Corn", 100, "🧀"),
      item("veg-bites", "Veg Crispy", 90, "🥗"),
      item("veg-bites", "Cutlet (6 pcs)", 90, "🥔"),
      item("veg-bites", "Crispy Finger Potato", 90, "🍟"),
      item("veg-bites", "Cheese Ball (6 pcs)", 100, "🧀"),
      item("veg-bites", "Drumstick (6 pcs)", 110, "🍢"),
      item("veg-bites", "Chilli Cheese Ball (8 pcs)", 150, "🌶️", "Hot pick"),
    ],
  },
  {
    id: "pizza",
    name: "Pizza",
    short: "Pizza",
    emoji: "🍕",
    blurb: "Stretchy cheese. Zero regrets.",
    accent: "#ff7a45",
    items: [
      item("pizza", "Margarita", 100, "🍕"),
      item("pizza", "Cheese and Corn", 120, "🌽"),
      item("pizza", "Mexican", 150, "🌶️"),
      item("pizza", "Double Cheese", 170, "🧀", "Extra cheesy"),
      item("pizza", "Signature Special", 200, "👑", "Signature"),
    ],
  },
  {
    id: "sandwich",
    name: "Sandwich",
    short: "Sandwich",
    emoji: "🥪",
    blurb: "Toasted, loaded, hand-held happiness.",
    accent: "#e8c36a",
    items: [
      item("sandwich", "Bread Butter", 30, "🍞"),
      item("sandwich", "Butter Bread Jam", 40, "🍓"),
      item("sandwich", "Masala Sandwich", 50, "🥪"),
      item("sandwich", "Cheese Bread Jam", 60, "🧀"),
      item("sandwich", "Cheese Chilli Sandwich", 60, "🌶️"),
      item("sandwich", "Burger", 60, "🍔"),
      item("sandwich", "Vegetable Sandwich", 70, "🥬"),
      item("sandwich", "Vegetable Sandwich Cheese", 90, "🧀"),
      item("sandwich", "Cheese Sandwich", 70, "🧀"),
      item("sandwich", "Cheese Burger", 70, "🍔"),
      item("sandwich", "Cheese Garlic Sandwich", 80, "🧄"),
      item("sandwich", "Garlic Bread (3 pcs)", 90, "🥖"),
    ],
  },
  {
    id: "maggi",
    name: "Maggi",
    short: "Maggi",
    emoji: "🍜",
    blurb: "The comfort food, levelled up.",
    accent: "#ffb020",
    items: [
      item("maggi", "Normal", 60, "🍜"),
      item("maggi", "Masala", 80, "🌶️"),
      item("maggi", "Veg Masala", 90, "🥕"),
      item("maggi", "Veg Cheese Masala", 120, "🧀"),
      item("maggi", "Cheese Butter Masala", 100, "🧈"),
      item("maggi", "Butter Tadka", 110, "🧈"),
      item("maggi", "Cheese Tadka Maggi", 130, "🧀", "Fan fave"),
      item("maggi", "Veg Cheese Tadka", 150, "🔥", "Fan fave"),
    ],
  },
  {
    id: "french-fries",
    name: "French fries",
    short: "Fries",
    emoji: "🍟",
    blurb: "Golden, salty, shareable.",
    accent: "#ffd23f",
    items: [
      item("french-fries", "French Fries (120gm)", 50, "🍟"),
      item("french-fries", "Farali Chips", 70, "🥔"),
      item("french-fries", "Per Peri (120gm)", 70, "🌶️"),
      item("french-fries", "Cheese (120gm)", 100, "🧀"),
    ],
  },
  {
    id: "puff",
    name: "Puff",
    short: "Puff",
    emoji: "🥐",
    blurb: "Flaky layers, fresh bake energy.",
    accent: "#e9a15b",
    items: [
      item("puff", "Puff", 25, "🥐"),
      item("puff", "Schezwan Puff", 35, "🌶️"),
      item("puff", "Ratlami Sev Puff", 35, "🥐"),
      item("puff", "Cheese Puff", 40, "🧀"),
      item("puff", "Vegetable Puff", 40, "🥕"),
    ],
  },
  {
    id: "nasta",
    name: "Nasta",
    short: "Nasta",
    emoji: "🥣",
    blurb: "Start the day right.",
    accent: "#f5c76b",
    items: [item("nasta", "Poha", 50, "🥣"), item("nasta", "Samosa", 60, "🥟")],
  },
  {
    id: "noodles",
    name: "Noodles",
    short: "Noodles",
    emoji: "🍜",
    blurb: "Wok-tossed. Smoky. Slurp-worthy.",
    accent: "#ff6b3d",
    items: [
      item("noodles", "Hakka Noodles", 90, "🍜"),
      item("noodles", "Manchurian Noodles", 100, "🥢"),
      item("noodles", "Schezwan Noodles", 90, "🌶️"),
      item("noodles", "Chili Garlic Noodles", 100, "🧄"),
      item("noodles", "Burnt Garlic Noodles", 110, "🔥", "Smoky"),
      item("noodles", "Triple Noodles", 120, "🍜"),
      item("noodles", "Singapuri Noodles", 110, "🍜"),
    ],
  },
  {
    id: "chinese",
    name: "Chinese",
    short: "Chinese",
    emoji: "🥡",
    blurb: "Street-style Indo-Chinese classics.",
    accent: "#ff4d4d",
    items: [
      item("chinese", "Manchurian", 90, "🥡"),
      item("chinese", "Gravy", 100, "🍲"),
      item("chinese", "Chinese Bhel", 90, "🥗"),
      item("chinese", "Dragon Potato", 100, "🐉", "Crunchy"),
      item("chinese", "Bomby Bhel", 100, "💣"),
      item("chinese", "Signature Bhel", 130, "👑", "Signature"),
    ],
  },
  {
    id: "rice",
    name: "Rice (Fried Rice)",
    short: "Rice",
    emoji: "🍚",
    blurb: "Fluffy, fiery, full-on flavour.",
    accent: "#ffc857",
    items: [
      item("rice", "Veg Fry", 90, "🍚"),
      item("rice", "Schezwan", 100, "🌶️"),
      item("rice", "Singapuri", 110, "🍚"),
      item("rice", "Manchurian", 110, "🥡"),
      item("rice", "Hong Kong", 110, "🍛"),
      item("rice", "Mexican", 110, "🌮"),
      item("rice", "Triple", 130, "🍛", "Loaded"),
    ],
  },
  {
    id: "jain-food",
    name: "Jain Food",
    short: "Jain",
    emoji: "🌿",
    blurb: "Made Jain-friendly, never boring.",
    accent: "#8ddc7a",
    items: [
      item("jain-food", "Jain Bhel", 90, "🥗"),
      item("jain-food", "Cheese Chilli Sandwich", 60, "🥪"),
      item("jain-food", "Manchurian (All Fried Rices)", 90, "🍛"),
    ],
  },
  {
    id: "tea",
    name: "Tea",
    short: "Tea",
    emoji: "🍵",
    blurb: "Chai o'clock, every o'clock.",
    accent: "#d9a066",
    items: [
      item("tea", "Regular Tea", 15, "🍵"),
      item("tea", "Kulhad Tea", 30, "🏺"),
      item("tea", "Masala Tea", 50, "🌿"),
      item("tea", "Ginger Masala Tea", 50, "🫚"),
      item("tea", "Born Tea", 50, "🍵"),
      item("tea", "Signature Special Tea (4 Person)", 150, "🫖", "Share it"),
    ],
  },
  {
    id: "coffee",
    name: "Coffee",
    short: "Coffee",
    emoji: "☕",
    blurb: "Brewed bold. Sipped slow.",
    accent: "#c98a5a",
    items: [
      item("coffee", "Regular Coffee", 30, "☕"),
      item("coffee", "Vanilla Coffee", 50, "🍦"),
      item("coffee", "Hazelnut Coffee", 50, "🌰"),
      item("coffee", "Classic Coffee", 50, "☕"),
      item("coffee", "Butterscotch Coffee", 50, "🍮"),
    ],
  },
  {
    id: "beverages",
    name: "Beverages",
    short: "Beverage",
    emoji: "🥤",
    blurb: "Ice-cold and ready.",
    accent: "#4cc9f0",
    items: [
      drink("Cola", "🥤"),
      drink("Powerup", "⚡"),
      { id: "beverages-nimbu-pani", name: "Nimbu Pani", price: 10, emoji: "🍋" },
      drink("Mango", "🥭"),
      drink("Jeera", "🫗"),
      drink("Orange", "🍊"),
      drink("Sprite", "🫧"),
      { id: "beverages-pulpy", name: "Pulpy", price: 20, emoji: "🧃" },
      { id: "beverages-buttermilk-salt", name: "Buttermilk (salt)", price: 10, emoji: "🥛" },
      { id: "beverages-curd-dahi", name: "Curd (dahi)", price: 20, emoji: "🥣" },
      drink("Water", "💧"),
    ],
  },
  {
    id: "chocolates",
    name: "Chocolates",
    short: "Chocolate",
    emoji: "🍫",
    blurb: "Sweet little extras.",
    accent: "#a0643c",
    priceOnRequest: true,
    // The printed menu lists these without prices, so they're not added to the cart.
    items: [
      { id: "chocolates-dairy-milk", name: "Dairy Milk", emoji: "🍫" },
      { id: "chocolates-five-star", name: "Five Star", emoji: "⭐" },
      { id: "chocolates-kitkat", name: "KitKat", emoji: "🍫" },
      { id: "chocolates-crispello", name: "Crispello", emoji: "🍬" },
    ],
  },
];

/** Hand-picked cards for the "Crowd favourites" rail. Purely editorial. */
export const FAVE_IDS = [
  "pizza-signature-special",
  "veg-bites-chilli-cheese-ball-8-pcs",
  "chinese-signature-bhel",
  "maggi-veg-cheese-tadka",
  "chinese-dragon-potato",
  "pizza-double-cheese",
  "noodles-burnt-garlic-noodles",
  "tea-signature-special-tea-4-person",
];

export const ALL_ITEMS: { item: MenuItem; cat: Category }[] = CATEGORIES.flatMap((cat) =>
  cat.items.map((item) => ({ item, cat })),
);

export const ITEM_COUNT = ALL_ITEMS.length;

export const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;
