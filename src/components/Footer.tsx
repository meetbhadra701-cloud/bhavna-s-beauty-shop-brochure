import { Phone, Mail } from "lucide-react";
import { STORE_NAME, CONTACT_PHONE, CONTACT_EMAIL } from "../config";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-ink/10 bg-cream-deep">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row">
          <div>
            <p className="font-display text-2xl font-semibold text-ink">{STORE_NAME}</p>
            <p className="mt-2 max-w-sm text-sm text-ink-soft">
              Salon-grade hair &amp; body care, curated and delivered locally.
            </p>
          </div>
          <div className="space-y-2 text-sm">
            <a href={`tel:${CONTACT_PHONE.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2 text-ink-soft hover:text-ink">
              <Phone className="h-4 w-4" aria-hidden="true" /> {CONTACT_PHONE}
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-2 text-ink-soft hover:text-ink">
              <Mail className="h-4 w-4" aria-hidden="true" /> {CONTACT_EMAIL}
            </a>
          </div>
        </div>
        <p className="mt-10 text-xs leading-relaxed text-ink-muted">
          Prices shown are estimated retail and may change. All product names, brands and images are
          trademarks of their respective owners, shown here for catalog reference only. This is a
          preview catalog — orders are completed manually by phone, text, or email.
        </p>
      </div>
    </footer>
  );
}
