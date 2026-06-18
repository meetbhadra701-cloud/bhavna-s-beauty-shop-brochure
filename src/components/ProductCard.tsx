import { motion, useReducedMotion } from "framer-motion";
import type { Product } from "../lib/types";
import { formatPrice } from "../lib/pricing";
import { ProductImage } from "./ProductImage";

interface Props {
  product: Product;
  onOpen: (p: Product) => void;
}

function fromPrice(p: Product): number | null {
  const prices = p.variants
    .filter((v) => v.available && v.listPrice != null)
    .map((v) => v.listPrice as number);
  return prices.length ? Math.min(...prices) : null;
}

export function ProductCard({ product, onOpen }: Props) {
  const reduce = useReducedMotion();
  const from = fromPrice(product);

  return (
    <motion.li layout className="list-none">
      <motion.article
        whileHover={reduce ? undefined : { y: -6 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-card transition-shadow hover:shadow-luxe focus-within:ring-2 focus-within:ring-ink focus-within:ring-offset-2 focus-within:ring-offset-cream"
      >
        <div className="relative aspect-square overflow-hidden bg-cream-deep">
          <ProductImage
            src={product.image}
            brand={product.brand}
            alt={`${product.brand} ${product.name}`}
            decorative
            className="h-full w-full object-contain p-6 transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <span className="absolute left-4 top-4 rounded-full bg-cream/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
            {product.brand}
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-2 p-5">
          <h3 className="font-display text-xl leading-snug text-ink">
            {/* button stretches over the whole card; heading stays navigable */}
            <button
              type="button"
              onClick={() => onOpen(product)}
              aria-label={`View ${product.brand} ${product.name}`}
              className="text-left outline-none after:absolute after:inset-0 after:content-['']"
            >
              {product.name}
            </button>
          </h3>
          <p className="text-sm text-ink-muted">{product.normCategory}</p>
          <div className="mt-auto flex items-end justify-between pt-3">
            <p className="text-ink">
              {from != null ? (
                <>
                  <span className="text-xs text-ink-muted">from </span>
                  <span className="font-display text-2xl font-semibold">{formatPrice(from)}</span>
                </>
              ) : (
                <span className="text-sm text-ink-muted">Ask us</span>
              )}
            </p>
            <span aria-hidden="true" className="text-sm font-semibold text-gold-deep underline-offset-4 group-hover:underline">
              View
            </span>
          </div>
        </div>
      </motion.article>
    </motion.li>
  );
}
