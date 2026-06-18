import * as Dialog from "@radix-ui/react-dialog";
import { X, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "../lib/cart-context";
import { formatPrice } from "../lib/pricing";
import { QuantityStepper } from "./QuantityStepper";
import { ProductImage } from "./ProductImage";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCheckout: () => void;
}

export function CartDrawer({ open, onOpenChange, onCheckout }: Props) {
  const cart = useCart();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm data-[state=open]:animate-fade-in" />
        <Dialog.Content className="fixed right-0 top-0 z-50 flex h-full w-[min(440px,100vw)] flex-col bg-cream shadow-luxe data-[state=open]:animate-slide-in-right">
          <header className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
            <Dialog.Title className="font-display text-2xl text-ink">Your cart</Dialog.Title>
            <Dialog.Close className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-cream-deep" aria-label="Close cart">
              <X className="h-5 w-5" aria-hidden="true" />
            </Dialog.Close>
          </header>

          {cart.lines.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
              <ShoppingBag className="h-10 w-10 text-ink-muted" aria-hidden="true" />
              <p className="text-ink-soft">Your cart is empty.</p>
              <Dialog.Close className="text-sm font-semibold text-gold-deep underline underline-offset-4">
                Continue browsing
              </Dialog.Close>
            </div>
          ) : (
            <>
              <ul role="list" className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
                {cart.lines.map((l) => (
                  <li key={l.id} className="flex gap-4 py-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white">
                      <ProductImage
                        src={l.image}
                        brand={l.brand}
                        alt={`${l.brand} ${l.name}`}
                        decorative
                        className="h-full w-full object-contain p-2"
                        placeholderClassName="grid h-full w-full place-items-center font-display text-2xl text-gold-deep"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-gold-deep">{l.brand}</p>
                      <p className="text-sm font-medium leading-snug text-ink">{l.name}</p>
                      <p className="text-xs text-ink-muted">{l.size}</p>
                      <div className="mt-1 flex items-center justify-between">
                        <QuantityStepper
                          value={l.qty}
                          onChange={(q) => cart.setQty(l.id, q)}
                          label={`${l.name}, ${l.size}`}
                          min={0}
                        />
                        <span className="text-sm font-semibold text-ink">{formatPrice(l.unitPrice * l.qty)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => cart.remove(l.id)}
                      className="self-start text-ink-muted transition hover:text-ink"
                      aria-label={`Remove ${l.name}, ${l.size} from cart`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>

              <footer className="border-t border-ink/10 px-6 py-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-ink-soft">Subtotal</span>
                  <span className="font-display text-2xl font-semibold text-ink">{formatPrice(cart.subtotal)}</span>
                </div>
                <button
                  type="button"
                  onClick={onCheckout}
                  className="w-full rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-cream transition hover:bg-ink-soft"
                >
                  Proceed to checkout
                </button>
                <p className="mt-3 text-center text-xs text-ink-muted">Estimated retail prices. No payment taken online.</p>
              </footer>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
