import { useEffect, useMemo, useRef, useState } from "react";
import productsData from "./data/products.json";
import type { Product } from "./lib/types";
import { useCart } from "./lib/cart-context";
import { useAnnouncer } from "./lib/announcer";
import { filterProducts } from "./lib/catalog";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { FilterBar } from "./components/FilterBar";
import { ProductGrid } from "./components/ProductGrid";
import { ProductModal } from "./components/ProductModal";
import { CartDrawer } from "./components/CartDrawer";
import { CheckoutModal } from "./components/CheckoutModal";
import { Footer } from "./components/Footer";

const PRODUCTS = productsData as unknown as Product[];
const BRAND_ORDER = ["Redken", "Pureology", "amika", "Matrix", "Olaplex", "Biolage", "Hempz", "Kryolan", "Dermalogica"];
const CATEGORY_ORDER = [
  "Shampoo",
  "Conditioner",
  "Dry Shampoo",
  "Co-Wash",
  "Mask",
  "Treatment",
  "Leave-In",
  "Spray",
  "Serum & Oil",
  "Styling",
  "Body",
  "Lip",
  "Sunscreen",
  "Makeup Remover",
];

export default function App() {
  const cart = useCart();
  const { announce } = useAnnouncer();

  const [search, setSearch] = useState("");
  const [brands, setBrands] = useState<Set<string>>(new Set());
  const [categories, setCategories] = useState<Set<string>>(new Set());

  const [active, setActive] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const catalogRef = useRef<HTMLDivElement>(null);

  const brandList = useMemo(
    () => BRAND_ORDER.filter((b) => PRODUCTS.some((p) => p.brand === b)),
    []
  );
  const categoryList = useMemo(() => {
    const present = new Set(PRODUCTS.map((p) => p.normCategory));
    return CATEGORY_ORDER.filter((c) => present.has(c));
  }, []);

  const filtered = useMemo(
    () => filterProducts(PRODUCTS, { brands, categories, query: search }),
    [search, brands, categories]
  );

  // debounced result-count announcement
  useEffect(() => {
    const t = window.setTimeout(() => {
      announce(`${filtered.length} ${filtered.length === 1 ? "product" : "products"}`);
    }, 400);
    return () => window.clearTimeout(t);
  }, [filtered.length, announce]);

  const toggle = (set: Set<string>, value: string, setter: (s: Set<string>) => void) => {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    setter(next);
  };

  const openProduct = (p: Product) => {
    setActive(p);
    setModalOpen(true);
  };

  const shop = () => {
    catalogRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    catalogRef.current?.focus({ preventScroll: true });
  };

  return (
    <div id="top">
      <a
        href="#catalog"
        className="skip-link"
        onClick={() => {
          // ensure focus actually lands in the catalog, not just the scroll
          window.setTimeout(() => catalogRef.current?.focus(), 0);
        }}
      >
        Skip to products
      </a>

      <Header cartCount={cart.count} onOpenCart={() => setCartOpen(true)} search={search} onSearch={setSearch} />

      <main>
        <Hero onShop={shop} productCount={PRODUCTS.length} brandCount={brandList.length} />

        <section
          id="catalog"
          ref={catalogRef}
          tabIndex={-1}
          aria-label="Product catalog"
          className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 outline-none sm:px-6"
        >
          <h2 className="mb-6 font-display text-3xl font-semibold text-ink">Browse the collection</h2>
          <div className="mb-8">
            <FilterBar
              brands={brandList}
              categories={categoryList}
              selectedBrands={brands}
              selectedCategories={categories}
              onToggleBrand={(b) => toggle(brands, b, setBrands)}
              onToggleCategory={(c) => toggle(categories, c, setCategories)}
              onClear={() => {
                setBrands(new Set());
                setCategories(new Set());
                setSearch("");
              }}
              resultCount={filtered.length}
            />
          </div>
          <ProductGrid products={filtered} onOpen={openProduct} />
        </section>
      </main>

      <Footer />

      <ProductModal product={active} open={modalOpen} onOpenChange={setModalOpen} />
      <CartDrawer
        open={cartOpen}
        onOpenChange={setCartOpen}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />
      <CheckoutModal open={checkoutOpen} onOpenChange={setCheckoutOpen} />
    </div>
  );
}
