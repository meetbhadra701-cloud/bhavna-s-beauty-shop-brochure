import { useState } from "react";
import { safeImageSrc } from "../lib/safe";

interface Props {
  src: string | null;
  brand: string;
  alt: string;
  className?: string;
  placeholderClassName?: string;
  /** Decorative image (name shown adjacent) → empty alt. */
  decorative?: boolean;
}

/**
 * Product image with a built-in fallback: if the source is missing, unsafe,
 * or fails to load (CDN/asset failure), it renders a branded gradient
 * placeholder instead of a broken-image icon.
 */
export function ProductImage({
  src,
  brand,
  alt,
  className,
  placeholderClassName,
  decorative,
}: Props) {
  const safe = safeImageSrc(src);
  const [failed, setFailed] = useState(false);

  if (!safe || failed) {
    return (
      <div
        aria-hidden={decorative ? "true" : undefined}
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : alt}
        className={
          placeholderClassName ??
          "grid h-full w-full place-items-center bg-gradient-to-br from-cream-deep to-gold-soft/30 font-display text-5xl text-gold-deep"
        }
      >
        {brand[0]}
      </div>
    );
  }

  return (
    <img
      src={safe}
      alt={decorative ? "" : alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
