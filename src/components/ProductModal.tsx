import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Check } from "lucide-react";
import type { Product } from "../lib/types";
import { formatPrice } from "../lib/pricing";
import { useCart } from "../lib/cart-context";
import { useAnnouncer } from "../lib/announcer";
import { SizeSelector } from "./SizeSelector";
import { QuantityStepper } from "./QuantityStepper";
import { ProductImage } from "./ProductImage";

interface Props {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProductModal({ product, open, onOpenChange }: Props) {
  const cart = useCart();
  const { announce } = useAnnouncer();
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [trackedId, setTrackedId] = useState<string | null>(null);

  // Reset the selection when a different product opens. Adjusting state during
  // render on a changed prop is React's endorsed pattern (no effect needed).
  if (product && product.id !== trackedId) {
    setTrackedId(product.id);
    const first = product.variants.find((v) => v.available);
    setSize(first ? first.size : null);
    setQty(1);
    setJustAdded(false);
  }

  if (!product) return null;
  const variant = product.variants.find((v) => v.size === size) ?? null;
  const price = variant?.listPrice ?? null;

  const addToCart = () => {
    if (!variant || price == null) return;
    cart.add(
      {
        id: `${product.id}::${variant.size}`,
        productId: product.id,
        name: product.name,
        brand: product.brand,
        image: product.image,
        size: variant.size,
        unitPrice: price,
      },
      qty
    );
    announce(`${qty} × ${product.name}, ${variant.size}, added to cart`);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2200);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm data-[state=open]:animate-fade-in" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 grid max-h-[92vh] w-[min(960px,94vw)] -translate-x-1/2 -translate-y-1/2 grid-cols-1 overflow-y-auto rounded-3xl bg-cream shadow-luxe data-[state=open]:animate-scale-in md:grid-cols-2">
          <Dialog.Close
            className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-cream/80 text-ink transition hover:bg-cream-deep"
            aria-label="Close product details"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </Dialog.Close>

          <div className="flex items-center justify-center bg-white p-8 md:rounded-l-3xl">
            <ProductImage
              src={product.image}
              brand={product.brand}
              alt={`${product.brand} ${product.name}`}
              className="max-h-[360px] w-full object-contain"
              placeholderClassName="grid h-64 w-full place-items-center font-display text-6xl text-gold-deep"
            />
          </div>

          <div className="flex flex-col gap-4 p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold-deep">
              {product.brand} · {product.normCategory}
            </p>
            <Dialog.Title className="font-display text-3xl leading-tight text-ink">
              {product.name}
            </Dialog.Title>
            <Dialog.Description className="max-h-40 overflow-y-auto text-sm leading-relaxed text-ink-soft">
              {product.description || "A salon favourite, curated for you."}
            </Dialog.Description>

            <div className="mt-1">
              <p className="mb-2 text-sm font-semibold text-ink">Size</p>
              <SizeSelector variants={product.variants} selectedSize={size} onSelect={setSize} />
            </div>

            <div className="mt-2 flex items-end justify-between">
              <div>
                <p className="text-xs text-ink-muted">Your price</p>
                <p className="font-display text-3xl font-semibold text-ink">
                  {price != null ? formatPrice(price) : "Ask us"}
                </p>
              </div>
              <QuantityStepper value={qty} onChange={setQty} label={`${product.name}, ${size ?? ""}`} />
            </div>

            <button
              type="button"
              onClick={addToCart}
              disabled={price == null}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-cream transition hover:bg-ink-soft disabled:opacity-40"
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" /> Added to cart
                </>
              ) : (
                <>Add {product.name} to cart</>
              )}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
