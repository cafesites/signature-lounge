"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { CartLine } from "@/lib/whatsapp";
import { cartCount, cartTotal } from "@/lib/whatsapp";

type Action =
  | { type: "hydrate"; lines: CartLine[] }
  | { type: "add"; line: Omit<CartLine, "qty"> }
  | { type: "inc"; key: string }
  | { type: "dec"; key: string }
  | { type: "remove"; key: string }
  | { type: "clear" };

function reducer(state: CartLine[], a: Action): CartLine[] {
  switch (a.type) {
    case "hydrate":
      return a.lines;
    case "add": {
      const hit = state.find((l) => l.key === a.line.key);
      if (hit) return state.map((l) => (l.key === a.line.key ? { ...l, qty: Math.min(l.qty + 1, 50) } : l));
      return [...state, { ...a.line, qty: 1 }];
    }
    case "inc":
      return state.map((l) => (l.key === a.key ? { ...l, qty: Math.min(l.qty + 1, 50) } : l));
    case "dec":
      // Going below 1 removes the line.
      return state.flatMap((l) => (l.key !== a.key ? [l] : l.qty > 1 ? [{ ...l, qty: l.qty - 1 }] : []));
    case "remove":
      return state.filter((l) => l.key !== a.key);
    case "clear":
      return [];
  }
}

type CartCtx = {
  lines: CartLine[];
  count: number;
  total: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (line: Omit<CartLine, "qty">) => void;
  inc: (key: string) => void;
  dec: (key: string) => void;
  remove: (key: string) => void;
  clear: () => void;
  qtyOf: (key: string) => number;
};

const Ctx = createContext<CartCtx | null>(null);
const STORAGE_KEY = "sl-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, []);
  const [open, setOpen] = useState(false);
  // Ref (not state): we only need to know whether the first restore has finished.
  const hydrated = useRef(false);

  // Restore the cart after mount (avoids SSR/client mismatch).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) dispatch({ type: "hydrate", lines: parsed });
      }
    } catch {
      /* corrupted storage — start fresh */
    }
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* private mode / quota — cart simply won't persist */
    }
  }, [lines]);

  const add = useCallback((line: Omit<CartLine, "qty">) => dispatch({ type: "add", line }), []);
  const inc = useCallback((key: string) => dispatch({ type: "inc", key }), []);
  const dec = useCallback((key: string) => dispatch({ type: "dec", key }), []);
  const remove = useCallback((key: string) => dispatch({ type: "remove", key }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      count: cartCount(lines),
      total: cartTotal(lines),
      open,
      setOpen,
      add,
      inc,
      dec,
      remove,
      clear,
      qtyOf: (key) => lines.find((l) => l.key === key)?.qty ?? 0,
    }),
    [lines, open, add, inc, dec, remove, clear],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside <CartProvider>");
  return c;
}
