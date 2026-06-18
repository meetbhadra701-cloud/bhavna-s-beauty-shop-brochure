import { describe, it, expect } from "vitest";
import { toListPrice, formatPrice } from "./pricing";

describe("toListPrice — 60% markup, exact cents", () => {
  it("marks up the example $20 base to exactly $32.00", () => {
    expect(toListPrice(20)).toBe(32);
  });

  it("handles Redken All Soft 10.1oz base $16.43 → $26.29", () => {
    // 16.43 * 1.6 = 26.288 → 26.29
    expect(toListPrice(16.43)).toBe(26.29);
  });

  it("handles $17.51 base → $28.02", () => {
    // 17.51 * 1.6 = 28.016 → 28.02
    expect(toListPrice(17.51)).toBe(28.02);
  });

  it("handles Hempz Age Defying 17oz base $18.53 → $29.65", () => {
    // 18.53 * 1.6 = 29.648 → 29.65
    expect(toListPrice(18.53)).toBe(29.65);
  });

  it("rounds to the nearest cent", () => {
    // 49.44 * 1.6 = 79.104 → 79.10
    expect(toListPrice(49.44)).toBe(79.1);
  });
});

describe("formatPrice", () => {
  it("formats with two decimals and a $", () => {
    expect(formatPrice(32)).toBe("$32.00");
    expect(formatPrice(26.29)).toBe("$26.29");
  });
});
