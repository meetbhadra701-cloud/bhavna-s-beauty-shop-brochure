import { AnimatePresence, motion } from "framer-motion";
import type { Product } from "../lib/types";
import { ProductCard } from "./ProductCard";

interface Props {
  products: Product[];
  onOpen: (p: Product) => void;
}

export function ProductGrid({ products, onOpen }: Props) {
  if (products.length === 0) {
    return (
      <p className="py-20 text-center text-ink-muted">
        No products match those filters. Try clearing a few.
      </p>
    );
  }

  return (
    <motion.ul
      role="list"
      aria-label="Products"
      layout
      className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
    >
      <AnimatePresence mode="popLayout">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onOpen={onOpen} />
        ))}
      </AnimatePresence>
    </motion.ul>
  );
}
