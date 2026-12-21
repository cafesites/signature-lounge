"use client";

import Image from "next/image";
import { useState } from "react";
import { useCart } from "./CartProvider";
import { Stepper } from "./Stepper";
import { rupee, type Category, type MenuItem } from "@/lib/menu";
import { RESTAURANT } from "@/lib/config";

// Mobile: compact row (photo left, details right). sm+: photo-on-top grid card.
// `big` = the horizontal "Crowd favourites" cards.
export function ItemCard({ item, cat, big = false, photo }: { item: MenuItem; cat: Category; big?: boolean; photo?: string }) {
  const { add, inc, dec, qtyOf } = useCart();
  // For "10/20" items the customer toggles the price option first.
  const [optIdx, setOptIdx] = useState(0);
  const opt = item.options?.[optIdx];
  const price = opt?.price ?? item.price;
  const key = opt ? `${item.id}|${opt.label}` : item.id;
  const qty = qtyOf(key);
  const orderable = price !== undefined;

  const addToCart = () =>
    add({ key, itemId: item.id, name: item.name, cat: cat.short, option: opt?.label, price: price! });

  return (
    <article
      data-reveal
      className={`group relative flex overflow-hidden rounded-3xl border bg-card transition duration-300 hover:border-gold/40 ${
        big
          ? "w-[16.5rem] shrink-0 snap-start flex-col p-4 sm:w-72 sm:p-5"
          : "flex-row items-stretch gap-3 p-3 sm:flex-col sm:gap-0 sm:p-4 sm:hover:-translate-y-1"
      } ${qty > 0 ? "border-gold/50 shadow-[0_0_0_1px_rgba(242,184,75,0.3),0_18px_44px_-24px_rgba(242,184,75,0.5)]" : "border-white/[0.07]"}`}
    >
      {/* photo */}
      <div
        className={`relative shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-card-hi to-coal ${
          big ? "h-40 w-full" : "h-[7.5rem] w-[7.5rem] self-center sm:h-40 sm:w-full"
        }`}
      >
        {photo ? (
          <>
            <Image
              src={photo}
              alt=""
              fill
              sizes={big ? "288px" : "(max-width: 640px) 120px, (max-width: 1024px) 33vw, 25vw"}
              className="object-cover transition duration-500 group-hover:scale-110"
            />
            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/40 to-transparent" />
          </>
        ) : (
          // No photo yet: brand mark instead of a cartoon placeholder
          <div className="grid h-full w-full place-items-center">
            <Image src="/logo-mark.png" alt="" width={46} height={52} className="opacity-40" />
          </div>
        )}
        {item.badge && (
          <span className="absolute left-2 top-2 rounded-full bg-lime px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-ink shadow-md sm:text-[10px]">
            {item.badge}
          </span>
        )}
      </div>

      {/* text + controls */}
      <div className="relative flex min-w-0 flex-1 flex-col sm:mt-4">
        <h3 className="font-display text-[15px] font-bold leading-snug text-cream sm:text-lg">{item.name}</h3>

        {item.options && (
          <div className="mt-2 flex gap-1.5" role="radiogroup" aria-label={`${item.name} price option`}>
            {item.options.map((o, i) => (
              <button
                key={o.label}
                type="button"
                role="radio"
                aria-checked={i === optIdx}
                onClick={() => setOptIdx(i)}
                className={`min-h-10 min-w-14 rounded-full border px-4 text-sm font-bold transition ${
                  i === optIdx ? "border-gold bg-gold text-ink" : "border-white/15 text-cream/80"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3 sm:pt-4">
          {orderable ? (
            <span className="font-display text-xl font-extrabold text-gold-hi sm:text-2xl">{rupee(price!)}</span>
          ) : (
            <span className="text-xs font-semibold uppercase tracking-wide text-cream/65">Price on request</span>
          )}

          {orderable ? (
            qty > 0 ? (
              <Stepper qty={qty} onInc={() => inc(key)} onDec={() => dec(key)} label={item.name} />
            ) : (
              <button
                type="button"
                onClick={addToCart}
                aria-label={`Add ${item.name} to cart`}
                className="btn-gold inline-flex h-10 min-w-[5.5rem] items-center justify-center gap-1.5 rounded-full px-5 text-sm font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                <span className="text-lg leading-none">+</span> Add
              </button>
            )
          ) : (
            <a
              href={`https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(`Hi! I'd like to order ${item.name}. What's the price?`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-full border border-wa/50 px-4 text-sm font-bold text-wa transition hover:bg-wa/10"
            >
              Ask us
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
