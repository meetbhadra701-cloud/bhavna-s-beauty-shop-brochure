/* eslint-disable react-refresh/only-export-components --
   This module intentionally co-locates the cart provider with its hook and the
   pure reducer/sanitizer (which are unit-tested). Fast-refresh granularity is
   not a concern for this infrastructure file. */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type { CartLine } from "./types";

const STORAGE_KEY = "bbs-cart-v1";
const MAX_QTY = 99;
const MAX_LINES = 200;

/** Validate + clamp data read from localStorage (which a user can edit/corrupt). */
export function sanitizeLines(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const out: CartLine[] = [];
  for (const l of raw) {
    if (!l || typeof l !== "object") continue;
    const c = l as Record<string, unknown>;
    if (
      typeof c.id === "string" &&
      typeof c.productId === "string" &&
      typeof c.name === "string" &&
      typeof c.brand === "string" &&
      typeof c.size === "string" &&
      typeof c.unitPrice === "number" &&
      Number.isFinite(c.unitPrice) &&
      c.unitPrice >= 0 &&
      typeof c.qty === "number"
    ) {
      out.push({
        id: c.id,
        productId: c.productId,
        name: c.name,
        brand: c.brand,
        image: typeof c.image === "string" ? c.image : null,
        size: c.size,
        unitPrice: c.unitPrice,
        qty: Math.min(MAX_QTY, Math.max(1, Math.floor(c.qty))),
      });
    }
    if (out.length >= MAX_LINES) break;
  }
  return out;
}

const clampQty = (n: number) => Math.min(MAX_QTY, Math.max(0, Math.floor(n)));

export type Action =
  | { type: "add"; line: Omit<CartLine, "qty">; qty: number }
  | { type: "setQty"; id: string; qty: number }
  | { type: "remove"; id: string }
  | { type: "clear" }
  | { type: "hydrate"; lines: CartLine[] };

export function reducer(state: CartLine[], action: Action): CartLine[] {
  switch (action.type) {
    case "hydrate":
      return action.lines;
    case "add": {
      const existing = state.find((l) => l.id === action.line.id);
      if (existing) {
        return state.map((l) =>
          l.id === action.line.id ? { ...l, qty: clampQty(l.qty + action.qty) } : l
        );
      }
      if (state.length >= MAX_LINES) return state;
      return [...state, { ...action.line, qty: clampQty(action.qty) || 1 }];
    }
    case "setQty":
      return state
        .map((l) => (l.id === action.id ? { ...l, qty: clampQty(action.qty) } : l))
        .filter((l) => l.qty > 0);
    case "remove":
      return state.filter((l) => l.id !== action.id);
    case "clear":
      return [];
    default:
      return state;
  }
}

interface CartCtx {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (line: Omit<CartLine, "qty">, qty: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, []);

  // hydrate from localStorage once
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "hydrate", lines: sanitizeLines(JSON.parse(raw)) });
    } catch {
      /* ignore */
    }
  }, []);

  // persist
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines]);

  const value = useMemo<CartCtx>(() => {
    const count = lines.reduce((a, l) => a + l.qty, 0);
    const subtotal = lines.reduce((a, l) => a + l.qty * l.unitPrice, 0);
    return {
      lines,
      count,
      subtotal,
      add: (line, qty) => dispatch({ type: "add", line, qty }),
      setQty: (id, qty) => dispatch({ type: "setQty", id, qty }),
      remove: (id) => dispatch({ type: "remove", id }),
      clear: () => dispatch({ type: "clear" }),
    };
  }, [lines]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
