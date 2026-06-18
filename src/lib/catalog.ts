import type { Product } from "./types";

export interface CatalogFilters {
  brands: ReadonlySet<string>;
  categories: ReadonlySet<string>;
  query: string;
}

/** Max characters accepted from the search box (defense against pathological input). */
export const MAX_QUERY_LENGTH = 80;

/**
 * Pure catalog filter. All inputs are trusted static data except `query`,
 * which is user-controlled — it is only ever used for a case-insensitive
 * substring match here (never interpreted as HTML, a URL, or code), and is
 * length-capped by the caller / MAX_QUERY_LENGTH.
 */
export function filterProducts(products: readonly Product[], filters: CatalogFilters): Product[] {
  const { brands, categories } = filters;
  const q = filters.query.trim().slice(0, MAX_QUERY_LENGTH).toLowerCase();
  return products.filter((p) => {
    if (brands.size && !brands.has(p.brand)) return false;
    if (categories.size && !categories.has(p.normCategory)) return false;
    if (q) {
      const hay = `${p.brand} ${p.name} ${p.normCategory} ${p.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
