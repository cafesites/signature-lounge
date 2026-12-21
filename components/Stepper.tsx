"use client";

// Compact − qty + control, reused on menu cards and in the cart.
export function Stepper({
  qty,
  onInc,
  onDec,
  label,
  size = "md",
  full = false,
}: {
  qty: number;
  onInc: () => void;
  onDec: () => void;
  label: string;
  size?: "sm" | "md";
  /** Stretch to fill its container (used on narrow menu cards). */
  full?: boolean;
}) {
  const btn =
    size === "sm"
      ? "h-9 w-9 text-lg"
      : "h-10 w-10 text-xl";
  return (
    <div
      className={`items-center rounded-full border border-gold/40 bg-gold/10 text-gold-hi ${full ? "flex w-full justify-between sm:inline-flex sm:w-auto" : "inline-flex"}`}
      role="group"
      aria-label={`Quantity of ${label}`}
    >
      <button
        type="button"
        onClick={onDec}
        aria-label={`Remove one ${label}`}
        className={`${btn} grid place-items-center rounded-full font-bold transition hover:bg-gold/20 active:scale-90 focus-visible:outline-2 focus-visible:outline-gold`}
      >
        −
      </button>
      <span key={qty} className="anim-pop min-w-6 text-center text-sm font-bold tabular-nums" aria-live="polite">
        {qty}
      </span>
      <button
        type="button"
        onClick={onInc}
        aria-label={`Add one more ${label}`}
        className={`${btn} grid place-items-center rounded-full font-bold transition hover:bg-gold/20 active:scale-90 focus-visible:outline-2 focus-visible:outline-gold`}
      >
        +
      </button>
    </div>
  );
}
