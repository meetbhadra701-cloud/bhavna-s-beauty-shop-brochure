import { describe, it, expect } from "vitest";
import { reducer, sanitizeLines, type Action } from "./cart-context";
import type { CartLine } from "./types";

const line = (over: Partial<CartLine> = {}): Omit<CartLine, "qty"> => ({
  id: "p1::300ml",
  productId: "p1",
  name: "All Soft Shampoo",
  brand: "Redken",
  image: null,
  size: "300ml",
  unitPrice: 26.29,
  ...over,
});

describe("cart reducer", () => {
  it("adds a new line", () => {
    const s = reducer([], { type: "add", line: line(), qty: 2 });
    expect(s).toHaveLength(1);
    expect(s[0].qty).toBe(2);
  });

  it("merges quantity for the same id", () => {
    let s = reducer([], { type: "add", line: line(), qty: 1 });
    s = reducer(s, { type: "add", line: line(), qty: 3 });
    expect(s).toHaveLength(1);
    expect(s[0].qty).toBe(4);
  });

  it("clamps quantity to a sane maximum", () => {
    const s = reducer([], { type: "add", line: line(), qty: 9999 });
    expect(s[0].qty).toBe(99);
  });

  it("removes a line when quantity hits zero", () => {
    let s = reducer([], { type: "add", line: line(), qty: 1 });
    s = reducer(s, { type: "setQty", id: "p1::300ml", qty: 0 } as Action);
    expect(s).toHaveLength(0);
  });

  it("removes by id", () => {
    let s = reducer([], { type: "add", line: line(), qty: 1 });
    s = reducer(s, { type: "remove", id: "p1::300ml" });
    expect(s).toHaveLength(0);
  });
});

describe("sanitizeLines (localStorage tamper protection)", () => {
  it("rejects non-arrays", () => {
    expect(sanitizeLines("not-an-array")).toEqual([]);
    expect(sanitizeLines({ a: 1 })).toEqual([]);
    expect(sanitizeLines(null)).toEqual([]);
  });

  it("drops malformed entries and keeps valid ones", () => {
    const input = [
      line({ id: "ok" }) && { ...line({ id: "ok" }), qty: 2 },
      { id: "bad" }, // missing fields
      { ...line({ id: "neg" }), qty: 1, unitPrice: -5 }, // negative price
      42,
    ];
    const out = sanitizeLines(input);
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe("ok");
  });

  it("clamps tampered quantities", () => {
    const out = sanitizeLines([{ ...line(), qty: 1000000 }]);
    expect(out[0].qty).toBe(99);
  });
});
