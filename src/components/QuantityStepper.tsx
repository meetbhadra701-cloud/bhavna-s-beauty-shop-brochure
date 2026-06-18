import { Minus, Plus } from "lucide-react";
import { cn } from "../lib/utils";

interface Props {
  value: number;
  onChange: (next: number) => void;
  label: string; // e.g. "Olaplex No.4 Shampoo"
  min?: number;
  max?: number;
}

export function QuantityStepper({ value, onChange, label, min = 1, max = 99 }: Props) {
  const dec = () => onChange(Math.max(min, value - 1));
  const inc = () => onChange(Math.min(max, value + 1));
  const btn =
    "grid h-9 w-9 place-items-center rounded-full border border-ink/15 text-ink transition hover:border-ink/40 disabled:opacity-40 disabled:hover:border-ink/15";

  return (
    <div className="inline-flex items-center gap-3">
      <button type="button" className={btn} onClick={dec} disabled={value <= min} aria-label={`Decrease quantity of ${label}`}>
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span
        className="min-w-[2ch] text-center text-sm font-semibold tabular-nums"
        aria-live="polite"
        aria-atomic="true"
        aria-label={`Quantity of ${label}: ${value}`}
      >
        {value}
      </span>
      <button type="button" className={cn(btn)} onClick={inc} disabled={value >= max} aria-label={`Increase quantity of ${label}`}>
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
