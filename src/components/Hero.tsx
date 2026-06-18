import { motion, useReducedMotion } from "framer-motion";
import { STORE_NAME, STORE_TAGLINE } from "../config";

interface Props {
  onShop: () => void;
  productCount: number;
  brandCount: number;
}

export function Hero({ onShop, productCount, brandCount }: Props) {
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const } };

  return (
    <section className="relative overflow-hidden bg-ink text-cream">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_-10%,rgba(185,152,106,0.35),transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-gold/20 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl px-6 py-20 text-center sm:py-28">
        <motion.p {...rise(0)} className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-gold-soft">
          The Salon Collection
        </motion.p>
        <motion.h1 {...rise(0.08)} className="mx-auto max-w-3xl font-display text-5xl font-semibold leading-[1.05] sm:text-7xl">
          {STORE_NAME}
        </motion.h1>
        <motion.p {...rise(0.16)} className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-cream/80 sm:text-lg">
          {STORE_TAGLINE}
        </motion.p>
        <motion.div {...rise(0.24)} className="mt-9 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={onShop}
            className="rounded-full bg-cream px-8 py-3.5 text-sm font-semibold text-ink shadow-luxe transition hover:bg-white"
          >
            Shop the collection
          </button>
          <p className="text-sm text-cream/70">
            {productCount} products · {brandCount} premium brands
          </p>
        </motion.div>
      </div>
    </section>
  );
}
