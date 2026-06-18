import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { CartProvider } from "./lib/cart-context.tsx";
import { AnnouncerProvider } from "./lib/announcer.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <AnnouncerProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AnnouncerProvider>
    </ErrorBoundary>
  </StrictMode>
);
