import { Check } from "lucide-react";
import { cn } from "../lib/utils";

interface Props {
  brands: string[];
  categories: string[];
  selectedBrands: Set<string>;
  selectedCategories: Set<string>;
  onToggleBrand: (b: string) => void;
  onToggleCategory: (c: string) => void;
  onClear: () => void;
  resultCount: number;
}

function Chip({
  label,
  pressed,
  onClick,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition",
        pressed
          ? "border-ink bg-ink text-cream"
          : "border-ink/20 bg-white text-ink-soft hover:border-ink/45"
      )}
    >
      {pressed && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
      {label}
    </button>
  );
}

export function FilterBar({
  brands,
  categories,
  selectedBrands,
  selectedCategories,
  onToggleBrand,
  onToggleCategory,
  onClear,
  resultCount,
}: Props) {
  const hasFilters = selectedBrands.size > 0 || selectedCategories.size > 0;

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Filter by brand" className="flex flex-wrap gap-2">
        {brands.map((b) => (
          <Chip key={b} label={b} pressed={selectedBrands.has(b)} onClick={() => onToggleBrand(b)} />
        ))}
      </div>
      <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <Chip key={c} label={c} pressed={selectedCategories.has(c)} onClick={() => onToggleCategory(c)} />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-muted">
          {resultCount} {resultCount === 1 ? "product" : "products"}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-semibold text-gold-deep underline underline-offset-4"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
