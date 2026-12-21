import { existsSync, readdirSync } from "fs";
import { join } from "path";

// Real food photos: drop `public/menu/<item-id>.jpg` (or .webp/.png) and the card picks it up
// automatically on the next build. Items without a photo keep the emoji tile.
// Item ids are listed in MENU-PHOTOS.md.
const dir = join(process.cwd(), "public", "menu");
const files = existsSync(dir) ? readdirSync(dir) : [];
const byId = new Map(files.map((f) => [f.replace(/\.(jpe?g|png|webp|avif)$/i, ""), f]));

export const photoFor = (id: string): string | undefined => {
  const f = byId.get(id);
  return f ? `/menu/${f}` : undefined;
};

/** First available photo among a category's items — used for round category thumbnails. */
export const categoryPhoto = (itemIds: string[]): string | undefined => {
  for (const id of itemIds) {
    const f = photoFor(id);
    if (f) return f;
  }
};
