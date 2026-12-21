import { ITEM_COUNT, CATEGORIES } from "@/lib/menu";
import { RESTAURANT } from "@/lib/config";
import { Hero3DLoader } from "./Hero3DLoader";

export function Hero() {
  const marquee = CATEGORIES.map((c) => c.name);
  return (
    <section id="top" className="relative isolate overflow-hidden">
      {/* ambient glows */}
      <div aria-hidden className="absolute -left-32 top-0 -z-10 h-[28rem] w-[28rem] rounded-full bg-gold/25 blur-[120px]" />
      <div aria-hidden className="absolute -right-24 top-40 -z-10 h-[24rem] w-[24rem] rounded-full bg-ember/20 blur-[120px]" />

      <Hero3DLoader />

      <div className="relative mx-auto flex min-h-[calc(72svh-4rem)] sm:min-h-[calc(100svh-8rem)] max-w-7xl flex-col justify-center px-5 pb-12 pt-10 sm:px-8 sm:pt-20">
        <p data-hero className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-gold-hi">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-wa opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-wa" />
          </span>
          Order on WhatsApp
        </p>

        <p data-hero className="-mt-2 mb-4 hidden text-sm sm:block font-semibold uppercase tracking-[0.3em] text-cream/50">{RESTAURANT.name} · {RESTAURANT.tagline}</p>
        <h1 className="font-display text-[clamp(3.2rem,12vw,9.5rem)] font-extrabold leading-[0.88] tracking-tighter" aria-label="Cravings, sorted.">
          <span aria-hidden className="block overflow-hidden pb-[0.16em] -mb-[0.08em]">
            {"Cravings,".split("").map((c, i) => (
              <span key={i} data-char className="inline-block">{c}</span>
            ))}
          </span>
          <span aria-hidden className="block overflow-hidden pb-[0.16em]">
            {"sorted.".split("").map((c, i) => (
              <span key={i} data-char className="text-gold-grad inline-block">{c}</span>
            ))}
          </span>
        </h1>

        <p data-hero className="mt-6 max-w-xl text-base text-cream/80 [text-shadow:0_2px_12px_rgba(0,0,0,0.9)] sm:text-xl sm:text-cream/70 sm:[text-shadow:none]">
          Cheesy pizzas, tadka Maggi, wok-fired noodles &amp; chai that hits different.{" "}
          <span className="text-cream">{ITEM_COUNT}+ items</span> — pick your vibe, tap add, and your order lands
          straight on our WhatsApp.
        </p>

        <div data-hero className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href="#faves"
            data-magnetic
            className="btn-gold inline-flex h-14 items-center gap-2 rounded-full px-8 text-base font-extrabold"
          >
            Order now <span aria-hidden>→</span>
          </a>
          <a
            href="#veg-bites"
            data-magnetic
            className="inline-flex h-14 items-center rounded-full border border-white/20 px-7 text-base font-bold text-cream transition hover:border-gold/60 hover:bg-white/5"
          >
            Browse menu
          </a>
        </div>

        {/* How it works */}
        <ol data-hero className="mt-10 hidden sm:grid max-w-2xl grid-cols-3 gap-3">
          {[
            ["1", "Pick", "your bites"],
            ["2", "Add", "qty & notes"],
            ["3", "Send", "on WhatsApp"],
          ].map(([n, t, s]) => (
            <li key={n} className="glass rounded-2xl p-3.5 sm:p-4">
              <span className="font-display text-2xl font-extrabold text-gold">{n}</span>
              <p className="text-sm font-bold sm:text-base">{t}</p>
              <p className="text-xs text-cream/55 sm:text-sm">{s}</p>
            </li>
          ))}
        </ol>

        {/* rotating badge */}
        <svg
          aria-hidden
          viewBox="0 0 200 200"
          className="anim-spin-slow absolute bottom-6 right-5 hidden h-36 w-36 text-gold sm:block lg:right-16 lg:h-44 lg:w-44"
        >
          <defs>
            <path id="circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
          </defs>
          <text fontSize="17" fontWeight="800" letterSpacing="4" fill="currentColor">
            <textPath href="#circ">ORDER NOW • FRESH & HOT • ORDER NOW • FRESH & HOT •</textPath>
          </text>
          <circle cx="100" cy="100" r="52" fill="#0a0705" stroke="currentColor" strokeWidth="1.5" />
          <image href="/logo-mark.png" x="76" y="70" width="48" height="55" />
        </svg>
      </div>

      {/* marquee */}
      <div className="relative -rotate-1 border-y border-gold/30 bg-gold py-3 text-ink" aria-hidden>
        <div data-marquee className="flex w-max gap-10 whitespace-nowrap font-display text-xl font-extrabold uppercase">
          {[...marquee, ...marquee].map((m, i) => (
            <span key={i} className="flex items-center gap-10">
              {m}
              <span>✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
