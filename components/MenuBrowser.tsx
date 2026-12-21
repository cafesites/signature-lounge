"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ItemCard } from "./ItemCard";
import { Faves } from "./Faves";
import { MenuSection } from "./MenuSection";
import { ALL_ITEMS, CATEGORIES, FAVE_IDS, type Category, type MenuItem } from "@/lib/menu";
import { RESTAURANT } from "@/lib/config";

type Photos = Record<string, string>;

const BUDGETS = [50, 100, 150];
// Extra words people actually type, mapped onto categories.
const ALIASES: Record<string, string> = {
  tea: "chai",
  beverages: "cold drink soda juice cola pani",
  sandwich: "toast bread",
  rice: "fried rice",
  noodles: "chowmein chow mein",
  chinese: "indo chinese",
  coffee: "cafe latte",
  "french-fries": "chips wedges",
  "veg-bites": "snacks starter",
  nasta: "breakfast snack",
};
const SUGGESTIONS = ["pizza", "maggi", "chai", "noodles", "fries", "sandwich", "cold drink"];

const minPrice = (i: MenuItem) => i.price ?? (i.options ? Math.min(...i.options.map((o) => o.price)) : undefined);
const hay = (i: MenuItem, c: Category) => `${i.name} ${c.name} ${c.short} ${ALIASES[c.id] ?? ""}`.toLowerCase();

export function MenuBrowser({ photos }: { photos: Photos }) {
  const [q, setQ] = useState("");
  const [budget, setBudget] = useState<number | null>(null);
  const [active, setActive] = useState(CATEGORIES[0].id);
  const input = useRef<HTMLInputElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  const query = q.trim().toLowerCase();
  const filtering = query.length > 0 || budget !== null;

  const results = useMemo(() => {
    if (!filtering) return [];
    const tokens = query.split(/\s+/).filter(Boolean);
    return ALL_ITEMS.filter(({ item, cat }) => {
      if (budget !== null) {
        const p = minPrice(item);
        if (p === undefined || p > budget) return false;
      }
      const h = hay(item, cat);
      return tokens.every((t) => h.includes(t));
    }).sort((a, b) => {
      // Names that start with the query first, then cheapest.
      const s = (x: MenuItem) => (query && x.name.toLowerCase().startsWith(query) ? 0 : 1);
      return s(a.item) - s(b.item) || (minPrice(a.item) ?? 999) - (minPrice(b.item) ?? 999);
    });
  }, [filtering, query, budget]);

  // "/" focuses search (like most modern apps); Esc clears it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /input|textarea/i.test((e.target as HTMLElement).tagName);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === input.current) setQ("");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Starting a search while scrolled deep in the menu would leave the user stranded below the (now short)
  // results, so bring the results into view. Runs only when filtering flips on/off, not per keystroke.
  const content = useRef<HTMLDivElement>(null);
  const wasFiltering = useRef(false);
  useEffect(() => {
    if (wasFiltering.current !== filtering) {
      const top = content.current?.getBoundingClientRect().top ?? 0;
      if (top < 150) content.current?.scrollIntoView({ block: "start" });
    }
    wasFiltering.current = filtering;
  }, [filtering]);

  // Scroll-spy for the category pills / sidebar (only while browsing, not filtering).
  useEffect(() => {
    if (filtering) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("section[data-cat]"));
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-190px 0px -60% 0px", threshold: 0 },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [filtering]);

  // Keep the active pill centred, scrolling only the pill bar (never the page).
  useEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>(`[data-pill="${active}"]`);
    if (bar.current && el) bar.current.scrollTo({ left: el.offsetLeft - bar.current.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  const goTo = (id: string) => {
    setQ("");
    setBudget(null);
    setActive(id);
    // wait a frame so the sections are mounted again if we were in results mode
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }));
  };

  return (
    <>
      {/* ───────── sticky toolbar: search + budget chips + category pills ───────── */}
      <div className="glass sticky top-[3.75rem] z-30 border-x-0 sm:top-[4.25rem]">
        <div className="mx-auto max-w-7xl px-5 pt-3 sm:px-8 lg:flex lg:items-center lg:gap-4 lg:py-3">
          <div className="relative lg:flex-1">
            <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gold" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              aria-label="Search the menu"
              placeholder='Search "pizza", "maggi", "chai"…'
              className="h-12 w-full rounded-2xl border border-white/12 bg-white/[0.06] pl-12 pr-24 text-base text-cream placeholder:text-cream/55 focus:border-gold focus:bg-gold/[0.07] focus:outline-none focus:ring-4 focus:ring-gold/15 [&::-webkit-search-cancel-button]:hidden"
            />
            {q ? (
              <button type="button" onClick={() => { setQ(""); input.current?.focus(); }} aria-label="Clear search" className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-lg text-cream hover:bg-white/20">
                ×
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md border border-white/15 px-2 py-0.5 text-xs text-cream/50 sm:block">/</kbd>
            )}
          </div>

          <div ref={bar} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-3 sm:-mx-8 sm:px-8 lg:mx-0 lg:shrink-0 lg:overflow-visible lg:px-0 lg:py-0">
            {BUDGETS.map((b) => (
              <button
                key={b}
                type="button"
                aria-pressed={budget === b}
                onClick={() => setBudget(budget === b ? null : b)}
                className={`h-11 shrink-0 rounded-full border px-4 text-sm font-extrabold transition ${
                  budget === b ? "border-lime bg-lime text-ink" : "border-lime/50 text-lime hover:bg-lime/10"
                }`}
              >
                Under ₹{b}
              </button>
            ))}
            <span aria-hidden className="mx-1 w-px shrink-0 self-stretch bg-white/10 lg:hidden" />
            {CATEGORIES.map((c) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                data-pill={c.id}
                aria-current={!filtering && active === c.id ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(c.id);
                }}
                className={`flex h-11 shrink-0 items-center gap-2 rounded-full border pl-1.5 pr-4 text-sm font-semibold transition lg:hidden ${
                  !filtering && active === c.id ? "border-gold bg-gold text-ink" : "border-white/10 text-cream/80 hover:border-gold/50"
                }`}
              >
                <span className="relative h-8 w-8 overflow-hidden rounded-full bg-card-hi">
                  {photos[c.items[0].id] && <Image src={catThumb(c, photos)} alt="" fill sizes="32px" className="object-cover" />}
                </span>
                {c.name}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* ───────── content: sidebar (desktop) + menu ───────── */}
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-10">
        <aside className="hidden lg:block">
          <nav aria-label="Menu categories" className="sticky top-36 max-h-[calc(100dvh-10rem)] space-y-1 overflow-y-auto py-8 pr-2">
            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-[0.25em] text-cream/60">Menu</p>
            {CATEGORIES.map((c) => {
              const on = !filtering && active === c.id;
              return (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(c.id);
                  }}
                  className={`flex items-center gap-3 rounded-2xl px-3 py-2 text-sm font-semibold transition ${
                    on ? "bg-gold text-ink" : "text-cream/75 hover:bg-white/[0.06]"
                  }`}
                >
                  <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-card-hi">
                    <Image src={catThumb(c, photos)} alt="" fill sizes="36px" className="object-cover" />
                  </span>
                  <span className="flex-1">{c.name}</span>
                  <span className={`text-xs ${on ? "text-ink/60" : "text-cream/55"}`}>{c.items.length}</span>
                </a>
              );
            })}
          </nav>
        </aside>

        <div ref={content} className="min-w-0 scroll-mt-44 lg:scroll-mt-36">
          {filtering ? (
            <Results
              items={results}
              photos={photos}
              query={q.trim()}
              budget={budget}
              onClear={() => {
                setQ("");
                setBudget(null);
              }}
              onSuggest={setQ}
            />
          ) : (
            <>
              <Faves photos={photos} faveIds={FAVE_IDS} />
              {CATEGORIES.map((cat) => (
                <MenuSection key={cat.id} cat={cat} photos={photos} />
              ))}
            </>
          )}
        </div>
      </div>
    </>
  );
}

const catThumb = (c: Category, photos: Photos) => photos[c.items.find((i) => photos[i.id])?.id ?? ""] ?? "/logo-mark.png";

function Results({
  items,
  photos,
  query,
  budget,
  onClear,
  onSuggest,
}: {
  items: { item: MenuItem; cat: Category }[];
  photos: Photos;
  query: string;
  budget: number | null;
  onClear: () => void;
  onSuggest: (s: string) => void;
}) {
  const label = [query && `“${query}”`, budget !== null && `under ₹${budget}`].filter(Boolean).join(" · ");
  return (
    <section aria-live="polite" className="py-8 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold sm:text-4xl">
          {items.length} {items.length === 1 ? "result" : "results"} <span className="text-cream/50">for {label}</span>
        </h2>
        <button type="button" onClick={onClear} className="h-10 rounded-full border border-white/20 px-4 text-sm font-bold hover:bg-white/10">
          Clear
        </button>
      </div>

      {items.length ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3">
          {items.map(({ item, cat }) => (
            <ItemCard key={item.id} item={item} cat={cat} photo={photos[item.id]} />
          ))}
        </div>
      ) : (
        <div className="glass rounded-3xl p-8 text-center">
          <Image src="/logo-mark.png" alt="" width={56} height={64} className="mx-auto opacity-60" />
          <p className="mt-4 font-display text-2xl font-extrabold">Nothing matches that — yet</p>
          <p className="mt-1 text-cream/60">Try one of these, or ask us directly.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => onSuggest(s)} className="h-10 rounded-full border border-gold/40 px-4 text-sm font-bold text-gold-hi hover:bg-gold/10">
                {s}
              </button>
            ))}
          </div>
          <a
            href={`https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(`Hi! Do you have ${query || "something"}?`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex h-11 items-center rounded-full bg-wa px-6 font-extrabold text-ink"
          >
            Ask on WhatsApp
          </a>
        </div>
      )}
    </section>
  );
}
