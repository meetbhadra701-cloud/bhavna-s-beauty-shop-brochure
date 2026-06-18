/* eslint-disable react-refresh/only-export-components --
   Provider co-located with its useAnnouncer hook (infrastructure module). */
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface AnnouncerCtx {
  announce: (msg: string) => void;
}

const Ctx = createContext<AnnouncerCtx | null>(null);

/**
 * One persistent polite live region, mounted at the root so the element exists
 * in the DOM before any message is written (otherwise the first message is missed).
 */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");
  const timer = useRef<number | undefined>(undefined);

  const announce = useCallback((msg: string) => {
    // clear then set so identical consecutive messages are re-announced
    setMessage("");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(msg), 60);
  }, []);

  return (
    <Ctx.Provider value={{ announce }}>
      {children}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {message}
      </div>
    </Ctx.Provider>
  );
}

export function useAnnouncer() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAnnouncer must be used within AnnouncerProvider");
  return ctx;
}
