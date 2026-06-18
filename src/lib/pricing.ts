import { MARKUP } from "../config";

/**
 * Retail listing price = wholesale base price × MARKUP, rounded to exact cents.
 * e.g. 20.00 → 32.00 ; 16.43 → 26.288 → 26.29
 */
export function toListPrice(base: number): number {
  return Math.round(base * MARKUP * 100) / 100;
}

export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}
