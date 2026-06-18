import { Component, type ErrorInfo, type ReactNode } from "react";
import { STORE_NAME, CONTACT_PHONE, CONTACT_EMAIL } from "../config";
import { sanitizePhoneHref } from "../lib/safe";

interface Props {
  children: ReactNode;
}
interface State {
  hasError: boolean;
}

/**
 * Catches render-time errors so a failure shows a calm, on-brand fallback
 * (with an alternate way to reach us) instead of a blank page or a raw stack
 * trace. No sensitive error detail is shown to the user.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Console only — never surfaced to the user. A real backend logger could go here.
    console.error("UI error boundary caught:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="grid min-h-screen place-items-center bg-cream px-6 text-center">
        <div className="max-w-md">
          <h1 className="font-display text-4xl text-ink">{STORE_NAME}</h1>
          <p className="mt-4 text-ink-soft">
            Something went wrong loading the catalog. Please refresh the page — or reach us directly
            and we'll help you place your order.
          </p>
          <div className="mt-6 flex flex-col items-center gap-2 text-sm font-semibold text-ink">
            <a className="underline underline-offset-4" href={sanitizePhoneHref(CONTACT_PHONE)}>
              Call or text {CONTACT_PHONE}
            </a>
            <a className="underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-8 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream transition hover:bg-ink-soft"
          >
            Reload the page
          </button>
        </div>
      </main>
    );
  }
}
