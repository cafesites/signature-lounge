import { ItemCard } from "./ItemCard";
import type { Category } from "@/lib/menu";

export function MenuSection({ cat, photos }: { cat: Category; photos: Record<string, string> }) {
  return (
    <section id={cat.id} data-cat className="scroll-mt-44 lg:scroll-mt-36 py-8 sm:py-12">
      <header data-reveal className="mb-5 sm:mb-6">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-3xl font-extrabold leading-none sm:text-4xl">{cat.name}</h2>
          <span className="rounded-full border border-white/15 px-2.5 py-1 text-xs font-bold text-cream/70">
            {cat.items.length} items
          </span>
        </div>
        <p className="mt-2 text-sm text-cream/70 sm:text-base">{cat.blurb}</p>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3">
        {cat.items.map((item) => (
          <ItemCard key={item.id} item={item} cat={cat} photo={photos[item.id]} />
        ))}
      </div>
    </section>
  );
}
