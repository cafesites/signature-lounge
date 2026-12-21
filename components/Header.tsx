"use client";

import Image from "next/image";
import { useCart } from "./CartProvider";
import { RESTAURANT } from "@/lib/config";

export function Header() {
  const { count, setOpen } = useCart();
  return (
    <header className="glass sticky top-0 z-40 border-x-0 border-t-0">
      <div className="mx-auto flex h-[3.75rem] max-w-7xl items-center justify-between px-5 sm:h-[4.25rem] sm:px-8">
        <a href="#top" className="flex items-center gap-2.5" aria-label={`${RESTAURANT.name} home`}>
          <Image src="/logo-mark.png" alt="" width={34} height={39} priority className="h-10 w-auto drop-shadow-[0_4px_12px_rgba(242,184,75,0.35)]" />
          <span className="hidden font-display text-lg font-extrabold leading-none tracking-tight min-[360px]:inline">
            Signature<span className="text-gold"> Lounge</span>
          </span>
        </a>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`}
          className="relative inline-flex h-11 items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 text-sm font-bold text-gold-hi transition hover:bg-gold/20 active:scale-95"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 7h12l-1 12H7L6 7Z" />
            <path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
          <span className="hidden sm:inline">Your order</span>
          <span
            key={count}
            className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-extrabold ${
              count > 0 ? "anim-pop bg-gold text-ink" : "bg-white/10 text-cream/60"
            }`}
          >
            {count}
          </span>
        </button>
      </div>
    </header>
  );
}
