"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { Stepper } from "./Stepper";
import { rupee } from "@/lib/menu";
import { RESTAURANT } from "@/lib/config";
import {
  ORDER_TYPE_LABEL,
  buildOrderMessage,
  makeOrderId,
  whatsappUrl,
  type Customer,
  type OrderType,
} from "@/lib/whatsapp";

const PROFILE_KEY = "sl-profile-v1";
const TYPES: OrderType[] = RESTAURANT.enableDelivery ? ["dine-in", "takeaway", "delivery"] : ["dine-in", "takeaway"];
// Simple stroke icons (no emoji) for the order-type buttons.
const ico = (d: string) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const TYPE_ICON: Record<OrderType, React.ReactNode> = {
  "dine-in": ico("M4 11h16M6 11V5h12v6M7 11l-1 8M17 11l1 8M12 11v8"), // table
  takeaway: ico("M5 8h14l-1 12H6L5 8ZM9 8a3 3 0 0 1 6 0"), // bag
  delivery: ico("M3 16V7h10v9M13 10h4l3 3v3h-2M7 18.5a1.5 1.5 0 1 0 0-.01M17 18.5a1.5 1.5 0 1 0 0-.01"), // truck
};

const EMPTY: Customer = { name: "", type: "dine-in", table: "", address: "", notes: "" };

// Remember name / order type / address for repeat customers (never notes).
// Safe as a lazy initialiser: the drawer renders nothing until opened, so no hydration mismatch.
function loadProfile(): Customer {
  if (typeof window === "undefined") return EMPTY;
  try {
    const p = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "{}") as Partial<Customer>;
    return {
      ...EMPTY,
      name: p.name ?? "",
      address: p.address ?? "",
      type: p.type && TYPES.includes(p.type) ? p.type : EMPTY.type,
    };
  } catch {
    return EMPTY;
  }
}

type Sent = { id: string; url: string; total: number };

export function CartDrawer() {
  const { lines, total, count, open, setOpen, inc, dec, remove, clear } = useCart();
  const [form, setForm] = useState<Customer>(loadProfile);
  const [errors, setErrors] = useState<{ name?: string; address?: string }>({});
  const [sent, setSent] = useState<Sent | null>(null);
  // true while WhatsApp is still opening — we only show "order placed" once the customer is back.
  const [opening, setOpening] = useState(false);
  const [closing, setClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Lock page scroll, close on Escape, and focus the panel while open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const opener = document.activeElement as HTMLElement | null; // give focus back on close
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !panelRef.current) return;
      // Keep Tab inside the dialog (focus trap)
      const f = panelRef.current.querySelectorAll<HTMLElement>('button, a[href], input, textarea, [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Switch from "Opening WhatsApp…" to the success screen when the customer returns to this page
  // (WhatsApp took over the screen), or after a fallback delay if nothing took over (e.g. desktop).
  useEffect(() => {
    if (!opening) return;
    const done = () => setOpening(false);
    const onVis = () => document.visibilityState === "visible" && done();
    let hidden = document.visibilityState === "hidden";
    const track = () => (hidden = hidden || document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", track);
    document.addEventListener("visibilitychange", onVis);
    const onFocus = () => hidden && done();
    window.addEventListener("focus", onFocus);
    const t = setTimeout(done, 6000);
    return () => {
      clearTimeout(t);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", track);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [opening]);

  function close() {
    // Play the exit animation first, then unmount.
    setClosing(true);
    setTimeout(() => {
      setOpen(false);
      setClosing(false);
      setSent(null);
      setOpening(false);
    }, 230);
  }

  const set = <K extends keyof Customer>(k: K, v: Customer[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors({});
  };

  function validate() {
    const errs: typeof errors = {};
    if (form.name.trim().length < 2) errs.name = "Tell us your name so we can call out your order.";
    if (form.type === "delivery" && form.address.trim().length < 6) errs.address = "Add your full delivery address.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  // Opens WhatsApp with the order pre-filled; the customer just taps send.
  function placeOrder() {
    if (!validate()) return;
    const id = makeOrderId();
    const url = whatsappUrl(buildOrderMessage(id, lines, form));

    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify({ name: form.name, address: form.address, type: form.type }));
    } catch {
      /* ignore */
    }

    // Must run synchronously inside the click so mobile browsers don't block the popup.
    // (No "noopener" feature: it makes window.open return null and would trigger the fallback too.)
    const w = window.open(url, "_blank");
    if (w) w.opener = null;
    else window.location.href = url; // popup blocked → open in the same tab

    setOpening(true);
    setSent({ id, url, total });
    clear();
    setForm((f) => ({ ...f, notes: "", table: "" }));
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-stretch md:justify-end" role="presentation">
      <div className={`anim-fade ${closing ? "is-closing" : ""} absolute inset-0 bg-black/70`} onClick={close} aria-hidden />

      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={sent ? "Order ready to send" : "Your order"}
        className={`anim-sheet ${closing ? "is-closing" : ""} relative flex max-h-[94dvh] w-full flex-col rounded-t-[2rem] border border-white/10 bg-coal outline-none md:max-h-none md:max-w-[460px] md:rounded-none md:rounded-l-[2rem]`}
      >
        <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-white/20 md:hidden" aria-hidden />

        <div className="flex items-center justify-between px-6 pb-3 pt-4">
          <h2 className="font-display text-2xl font-extrabold">{sent ? (opening ? "Opening WhatsApp…" : "Almost there!") : "Your order"}</h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-xl transition hover:bg-white/10"
          >
            ×
          </button>
        </div>

        {sent ? (
          <SentScreen sent={sent} opening={opening} onDone={close} />
        ) : count === 0 ? (
          <div className="grid flex-1 place-items-center px-8 py-16 text-center">
            <div>
              <Image src="/logo-mark.png" alt="" width={64} height={73} className="mx-auto opacity-60" />
              <p className="mt-4 font-display text-2xl font-extrabold">Nothing here yet</p>
              <p className="mt-1 text-cream/60">Your next favourite bite is one tap away.</p>
              <button
                type="button"
                onClick={close}
                className="btn-gold mt-6 inline-flex h-12 items-center rounded-full px-7 font-extrabold"
              >
                Browse the menu
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-4">
              {/* line items */}
              <ul className="divide-y divide-white/10">
                {lines.map((l) => (
                  <li key={l.key} className="flex items-center gap-3 py-3.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">
                        {l.name}
                        {l.option && <span className="ml-1.5 rounded-full bg-gold/15 px-2 py-0.5 text-xs text-gold-hi">{l.option}</span>}
                      </p>
                      <p className="text-xs text-cream/65">
                        {l.cat} · {rupee(l.price)} each
                      </p>
                    </div>
                    <Stepper size="sm" qty={l.qty} onInc={() => inc(l.key)} onDec={() => dec(l.key)} label={l.name} />
                    <p className="w-16 text-right font-display font-extrabold text-gold-hi">{rupee(l.price * l.qty)}</p>
                    <button
                      type="button"
                      onClick={() => remove(l.key)}
                      aria-label={`Remove ${l.name}`}
                      className="grid h-10 w-10 place-items-center rounded-full text-cream/60 transition hover:bg-white/10 hover:text-ember"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
                    </button>
                  </li>
                ))}
              </ul>

              {/* details */}
              <div className="space-y-4">
                <fieldset>
                  <legend className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-gold/80">How do you want it?</legend>
                  <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${TYPES.length}, minmax(0, 1fr))` }}>
                    {TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={form.type === t}
                        onClick={() => set("type", t)}
                        className={`rounded-2xl border px-2 py-3 text-sm font-bold transition ${
                          form.type === t ? "border-gold bg-gold text-ink" : "border-white/15 hover:border-gold/50"
                        }`}
                      >
                        <span className="mb-1 grid place-items-center" aria-hidden>
                          {TYPE_ICON[t]}
                        </span>
                        {ORDER_TYPE_LABEL[t]}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <Field label="Your name" error={errors.name}>
                  <input
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    autoComplete="name"
                    placeholder="e.g. Aarav"
                    aria-invalid={!!errors.name}
                    className="input"
                  />
                </Field>

                {form.type === "dine-in" && (
                  <Field label="Table no. (optional)">
                    <input value={form.table} onChange={(e) => set("table", e.target.value)} placeholder="e.g. 4" className="input" />
                  </Field>
                )}

                {form.type === "delivery" && (
                  <Field label="Delivery address" error={errors.address}>
                    <textarea
                      value={form.address}
                      onChange={(e) => set("address", e.target.value)}
                      autoComplete="street-address"
                      rows={2}
                      placeholder="House / flat, street, landmark"
                      aria-invalid={!!errors.address}
                      className="input resize-none"
                    />
                  </Field>
                )}

                <Field label="Anything we should know? (optional)">
                  <textarea
                    value={form.notes}
                    onChange={(e) => set("notes", e.target.value)}
                    rows={2}
                    placeholder="Less spicy, extra cheese, no onion…"
                    className="input resize-none"
                  />
                </Field>
              </div>
            </div>

            {/* footer / CTA */}
            <div className="border-t border-white/10 bg-card px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-cream/70">Total</span>
                <span className="font-display text-3xl font-extrabold text-gold-hi">{rupee(total)}</span>
              </div>
              {form.type !== "dine-in" && <p className="mt-1 text-xs text-cream/65">{RESTAURANT.parcelNote}</p>}
              <button
                type="button"
                onClick={placeOrder}
                className="mt-4 flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-wa text-base font-extrabold text-ink shadow-[0_12px_30px_-10px_rgba(37,211,102,0.7)] transition hover:brightness-110 active:scale-[0.98]"
              >
                <WhatsAppIcon /> Place order on WhatsApp
              </button>
              <p className="mt-2 text-center text-xs text-cream/60">
                Opens WhatsApp with your order ready — just hit send.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-[0.2em] text-gold/80">{label}</span>
      {children}
      {error && (
        <span role="alert" className="mt-1.5 block text-sm text-ember">
          {error}
        </span>
      )}
    </label>
  );
}

// Deterministic confetti so server/client markup always matches.
const CONFETTI = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 13) % 20) / 10,
  dur: 2.4 + ((i * 7) % 15) / 10,
  color: ["#f2b84b", "#ffd98a", "#ff5a36", "#25d366", "#fff3dc"][i % 5],
  size: 6 + (i % 4) * 3,
}));

function SentScreen({ sent, opening, onDone }: { sent: Sent; opening: boolean; onDone: () => void }) {
  if (opening) {
    return (
      <div className="flex-1 px-6 pb-8 pt-10 text-center" role="status">
        <span className="mx-auto block h-14 w-14 animate-spin rounded-full border-4 border-wa/25 border-t-wa" aria-hidden />
        <p className="mt-6 font-display text-2xl font-extrabold">Opening WhatsApp…</p>
        <p className="mx-auto mt-2 max-w-xs text-cream/65">
          Your order <strong className="text-cream">{sent.id}</strong> is ready in the chat. Tap <strong className="text-cream">send</strong> there to confirm it.
        </p>
        <a
          href={sent.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-wa font-extrabold text-ink"
        >
          <WhatsAppIcon /> Didn&apos;t open? Tap here
        </a>
      </div>
    );
  }
  return (
    <div className="relative flex-1 overflow-hidden px-6 pb-8 pt-6 text-center">
      {CONFETTI.map((c, i) => (
        <span
          key={i}
          aria-hidden
          className="pointer-events-none absolute top-0 rounded-sm"
          style={{
            left: `${c.left}%`,
            width: c.size,
            height: c.size * 1.6,
            background: c.color,
            animation: `confetti ${c.dur}s ${c.delay}s linear both`,
          }}
        />
      ))}
      <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-wa/15 text-wa" aria-hidden>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
      </span>
      <p className="mt-4 font-display text-3xl font-extrabold">
        Order <span className="text-gold-grad">{sent.id}</span>
      </p>
      <p className="mx-auto mt-3 max-w-xs text-cream/70">
        WhatsApp should have opened with your order filled in. <strong className="text-cream">Tap send</strong> there to
        confirm it with us — that&apos;s what puts it in our kitchen queue.
      </p>
      <p className="mt-2 font-display text-xl font-extrabold text-gold-hi">{rupee(sent.total)}</p>
      <p className="mt-1 text-xs text-cream/65">Parcel charges, if any, are added at the counter.</p>

      <a
        href={sent.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-wa font-extrabold text-ink"
      >
        <WhatsAppIcon /> Didn&apos;t open? Tap here
      </a>
      <button
        type="button"
        onClick={onDone}
        className="mt-3 h-12 w-full rounded-full border border-white/20 font-bold transition hover:bg-white/5"
      >
        Back to menu
      </button>
    </div>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.5 3.5A11.8 11.8 0 0 0 12 0C5.4 0 .1 5.3.1 11.9c0 2.1.6 4.1 1.6 5.9L0 24l6.4-1.7a12 12 0 0 0 5.7 1.5h.1c6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.2-3.6-8.4ZM12.1 21.8a9.9 9.9 0 0 1-5-1.4l-.4-.2-3.8 1 1-3.7-.2-.4a9.9 9.9 0 0 1-1.5-5.2c0-5.5 4.5-9.9 10-9.9 2.6 0 5.1 1 7 2.9a9.8 9.8 0 0 1 2.9 7c0 5.5-4.5 9.9-10 9.9Zm5.4-7.4c-.3-.1-1.800-.9-2-1-.3-.1-.5-.1-.7.1l-1 1.2c-.2.2-.4.2-.7.1a8 8 0 0 1-4-3.500c-.3-.5.3-.5.9-1.600.1-.2 0-.4 0-.5l-.9-2.200c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.300-1 1-1 2.500s1.100 2.900 1.200 3.100c.2.200 2.100 3.200 5.100 4.500 1.900.8 2.600.9 3.600.7.600-.1 1.800-.7 2-1.400.3-.7.3-1.300.2-1.400-.1-.1-.3-.2-.6-.3Z" />
    </svg>
  );
}
