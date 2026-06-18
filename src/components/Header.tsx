import { Search, ShoppingBag } from "lucide-react";
import { STORE_NAME } from "../config";

interface Props {
  cartCount: number;
  onOpenCart: () => void;
  search: string;
  onSearch: (value: string) => void;
}

export function Header({ cartCount, onOpenCart, search, onSearch }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3.5 sm:px-6">
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl"
        >
          {STORE_NAME}
        </a>

        <div role="search" className="ml-auto hidden w-full max-w-xs sm:block">
          <label htmlFor="product-search" className="sr-only">
            Search products
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input
              id="product-search"
              type="search"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              maxLength={80}
              autoComplete="off"
              placeholder="Search products…"
              className="w-full rounded-full border border-ink/15 bg-white py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-ink/40"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCart}
          className="relative ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ink/15 bg-white text-ink transition hover:border-ink/40 sm:ml-0"
          aria-label={`Cart, ${cartCount} item${cartCount === 1 ? "" : "s"}`}
        >
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          {cartCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -right-1 -top-1 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-gold-deep px-1 text-[11px] font-bold text-cream"
            >
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {/* mobile search */}
      <div role="search" className="px-4 pb-3 sm:hidden">
        <label htmlFor="product-search-mobile" className="sr-only">
          Search products
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            id="product-search-mobile"
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search products…"
            className="w-full rounded-full border border-ink/15 bg-white py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-ink/40"
          />
        </div>
      </div>
    </header>
  );
}
