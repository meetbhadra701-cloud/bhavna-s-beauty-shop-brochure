import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Phone, Mail, Copy, Check } from "lucide-react";
import { useCart } from "../lib/cart-context";
import { useAnnouncer } from "../lib/announcer";
import { formatPrice } from "../lib/pricing";
import { sanitizePhoneHref, buildMailtoHref } from "../lib/safe";
import { CONTACT_EMAIL, CONTACT_PHONE, CHECKOUT_MESSAGE, STORE_NAME } from "../config";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CheckoutModal({ open, onOpenChange }: Props) {
  const cart = useCart();
  const { announce } = useAnnouncer();
  const [copied, setCopied] = useState(false);

  const orderText = [
    `My ${STORE_NAME} order:`,
    ...cart.lines.map((l) => `• ${l.qty} × ${l.brand} ${l.name} (${l.size}) — ${formatPrice(l.unitPrice * l.qty)}`),
    `Total: ${formatPrice(cart.subtotal)}`,
  ].join("\n");

  const copyOrder = async () => {
    try {
      await navigator.clipboard.writeText(orderText);
      setCopied(true);
      announce("Order summary copied to clipboard");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      announce("Could not copy — please select the text manually");
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm data-[state=open]:animate-fade-in" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[92vh] w-[min(620px,94vw)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-cream p-7 shadow-luxe data-[state=open]:animate-scale-in">
          <Dialog.Close className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-cream-deep" aria-label="Close checkout">
            <X className="h-5 w-5" aria-hidden="true" />
          </Dialog.Close>

          <Dialog.Title className="font-display text-3xl text-ink">Complete your order</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-relaxed text-ink-soft">
            {CHECKOUT_MESSAGE}
          </Dialog.Description>

          {cart.lines.length > 0 ? (
            <div className="mt-5 rounded-2xl border border-ink/10 bg-white p-4">
              <h3 className="mb-3 text-sm font-semibold text-ink">Order summary</h3>
              <ul role="list" className="divide-y divide-ink/10">
                {cart.lines.map((l) => (
                  <li key={l.id} className="flex items-start justify-between gap-3 py-2 text-sm">
                    <span className="text-ink-soft">
                      {l.qty} × {l.brand} {l.name}{" "}
                      <span className="text-ink-muted">({l.size})</span>
                    </span>
                    <span className="shrink-0 font-semibold text-ink">{formatPrice(l.unitPrice * l.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-ink/10 pt-3">
                <span className="font-semibold text-ink">Total</span>
                <span className="font-display text-2xl font-semibold text-ink">{formatPrice(cart.subtotal)}</span>
              </div>
              <button
                type="button"
                onClick={copyOrder}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-ink/20 px-4 py-2 text-sm font-semibold text-ink transition hover:border-ink/50"
                aria-label="Copy order summary to clipboard"
              >
                {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                {copied ? "Copied!" : "Copy my order"}
              </button>
            </div>
          ) : (
            <p className="mt-5 text-ink-soft">Your cart is empty — add a few favourites first.</p>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <a
              href={sanitizePhoneHref(CONTACT_PHONE)}
              className="flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-semibold text-cream transition hover:bg-ink-soft"
            >
              <Phone className="h-4 w-4" aria-hidden="true" /> Call or text {CONTACT_PHONE}
            </a>
            <a
              href={buildMailtoHref(CONTACT_EMAIL, "Product order", orderText)}
              className="flex items-center justify-center gap-2 rounded-full border border-ink px-5 py-3.5 text-sm font-semibold text-ink transition hover:bg-cream-deep"
            >
              <Mail className="h-4 w-4" aria-hidden="true" /> Email your order
            </a>
          </div>
          <p className="mt-4 text-center text-xs text-ink-muted">
            Prices are estimated retail. We'll confirm availability and final total when you reach out.
            By contacting us with your order you agree that we may use your details to respond to your
            inquiry. We don't sell your personal information.
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
