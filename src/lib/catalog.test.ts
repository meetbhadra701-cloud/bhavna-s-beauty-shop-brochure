import { describe, it, expect } from "vitest";
import { filterProducts, MAX_QUERY_LENGTH } from "./catalog";
import type { Product } from "./types";

const mk = (over: Partial<Product>): Product => ({
  id: "x",
  brand: "Redken",
  category: "Shampoo",
  normCategory: "Shampoo",
  name: "All Soft Shampoo",
  description: "",
  image: null,
  variants: [{ size: "300ml", basePrice: 10, listPrice: 16, available: true }],
  ...over,
});

const PRODUCTS: Product[] = [
  mk({ id: "a", brand: "Redken", normCategory: "Shampoo", name: "All Soft Shampoo" }),
  mk({ id: "b", brand: "amika", normCategory: "Conditioner", name: "Big Hit Conditioner" }),
  mk({ id: "c", brand: "Hempz", normCategory: "Body", name: "Ocean Breeze Body Serum" }),
];

const S = (...v: string[]) => new Set(v);

describe("filterProducts", () => {
  it("returns all when no filters", () => {
    expect(filterProducts(PRODUCTS, { brands: S(), categories: S(), query: "" })).toHaveLength(3);
  });

  it("filters by brand", () => {
    const r = filterProducts(PRODUCTS, { brands: S("Hempz"), categories: S(), query: "" });
    expect(r.map((p) => p.id)).toEqual(["c"]);
  });

  it("filters by category", () => {
    const r = filterProducts(PRODUCTS, { brands: S(), categories: S("Conditioner"), query: "" });
    expect(r.map((p) => p.id)).toEqual(["b"]);
  });

  it("search is a plain case-insensitive substring match", () => {
    expect(filterProducts(PRODUCTS, { brands: S(), categories: S(), query: "ocean" })).toHaveLength(1);
    expect(filterProducts(PRODUCTS, { brands: S(), categories: S(), query: "OCEAN" })).toHaveLength(1);
  });

  // Injection payloads must never throw and never match (treated as literal text).
  it.each([
    "<script>alert(1)</script>",
    "<img src=x onerror=alert(1)>",
    "javascript:alert(1)",
    "../../etc/passwd",
    "' OR '1'='1",
    "${7*7}",
  ])("handles injection payload safely: %s", (payload) => {
    const run = () => filterProducts(PRODUCTS, { brands: S(), categories: S(), query: payload });
    expect(run).not.toThrow();
    expect(run()).toHaveLength(0);
  });

  it("caps absurdly long queries (no ReDoS / runaway work)", () => {
    const huge = "a".repeat(100000);
    const r = filterProducts(PRODUCTS, { brands: S(), categories: S(), query: huge });
    expect(r).toHaveLength(0);
    expect(MAX_QUERY_LENGTH).toBeLessThan(1000);
  });
});
