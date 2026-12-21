import { ItemCard } from "./ItemCard";
import { ALL_ITEMS } from "@/lib/menu";

// Horizontal snap-scroll rail of crowd favourites.
export function Faves({ photos, faveIds }: { photos: Record<string, string>; faveIds: string[] }) {
  const faves = faveIds
    .map((id) => ALL_ITEMS.find((x) => x.item.id === id))
    .filter((x): x is (typeof ALL_ITEMS)[number] => Boolean(x));

  return (
    <section id="faves" aria-labelledby="faves-title" className="scroll-mt-44 lg:scroll-mt-36 pb-4 pt-8 sm:pt-10">
      <div data-reveal className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="mb-1 inline-block rounded-full bg-lime px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-ink">
            Trending
          </p>
          <h2 id="faves-title" className="font-display text-3xl font-extrabold leading-none sm:text-4xl">
            Crowd favourites
          </h2>
        </div>
        <p className="hidden text-sm text-cream/60 sm:block">Swipe →</p>
      </div>
      <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:gap-4 sm:px-8 lg:mx-0 lg:px-0">
        {faves.map(({ item, cat }) => (
          <ItemCard key={item.id} item={item} cat={cat} big photo={photos[item.id]} />
        ))}
      </div>
    </section>
  );
}
