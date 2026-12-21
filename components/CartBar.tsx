"use client";

import { useCart } from "./CartProvider";
import { rupee } from "@/lib/menu";

// Floating "view order" pill — appears as soon as the first item is added.
export function CartBar() {
  const { count, total, open, setOpen } = useCart();
  if (count === 0 || open) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-gold anim-rise pointer-events-auto flex w-full max-w-md items-center justify-between rounded-full py-3 pl-6 pr-3 text-left"
      >
        <span className="flex flex-col leading-tight">
          <span className="text-xs font-bold uppercase tracking-wider opacity-70">
            {count} item{count === 1 ? "" : "s"}
          </span>
          <span key={total} className="anim-pop origin-left font-display text-xl font-extrabold">{rupee(total)}</span>
        </span>
        <span className="flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-extrabold text-gold-hi">
          View order <span aria-hidden>→</span>
        </span>
      </button>
    </div>
  );
}
