import { useRef } from "react";
import type { Variant } from "../lib/types";
import { formatPrice } from "../lib/pricing";
import { cn } from "../lib/utils";

interface Props {
  variants: Variant[];
  selectedSize: string | null;
  onSelect: (size: string) => void;
}

/**
 * Radiogroup: exactly one size is chosen. Roving tabindex + arrow keys move
 * across ALL sizes (including sold-out ones) so keyboard/SR users can reach and
 * hear the "unavailable" state. Sold-out radios receive focus but never select.
 */
export function SizeSelector({ variants, selectedSize, onSelect }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const moveTo = (index: number) => {
    const i = (index + variants.length) % variants.length;
    const v = variants[i];
    refs.current[i]?.focus();
    if (v.available) onSelect(v.size);
  };

  return (
    <div role="radiogroup" aria-label="Choose a size" className="flex flex-wrap gap-2">
      {variants.map((v, i) => {
        const checked = v.size === selectedSize;
        const name = v.available
          ? `${v.size}, ${v.listPrice != null ? formatPrice(v.listPrice) : "price on request"}`
          : `${v.size}, unavailable`;
        return (
          <button
            key={v.size}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-disabled={!v.available || undefined}
            aria-label={name}
            tabIndex={checked ? 0 : -1}
            onClick={() => v.available && onSelect(v.size)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                moveTo(i + 1);
              } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                moveTo(i - 1);
              } else if (e.key === "Home") {
                e.preventDefault();
                moveTo(0);
              } else if (e.key === "End") {
                e.preventDefault();
                moveTo(variants.length - 1);
              }
            }}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition",
              checked
                ? "border-ink bg-ink text-cream"
                : "border-ink/20 bg-white text-ink hover:border-ink/50",
              !v.available && "cursor-not-allowed border-dashed text-ink-muted line-through hover:border-ink/20"
            )}
          >
            {v.size}
            {!v.available && <span className="ml-1 no-underline">· sold out</span>}
          </button>
        );
      })}
    </div>
  );
}
