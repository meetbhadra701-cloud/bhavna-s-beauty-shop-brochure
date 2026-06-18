// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { ProductCard } from "./ProductCard";
import type { Product } from "../lib/types";

afterEach(cleanup);

const XSS = '<script>alert(1)</script><img src=x onerror=alert(1)>';

const product: Product = {
  id: "evil",
  brand: "Redken",
  category: "Shampoo",
  normCategory: "Shampoo",
  name: XSS,
  description: "",
  image: null,
  variants: [{ size: "300ml", basePrice: 10, listPrice: 16, available: true }],
};

describe("ProductCard — output encoding (XSS)", () => {
  it("renders a malicious product name as inert text, not markup", () => {
    const { container } = render(<ProductCard product={product} onOpen={() => {}} />);

    // No live <script> and no injected <img onerror> should exist in the DOM.
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img[onerror]")).toBeNull();

    // The raw string is present as escaped text content (React escapes it).
    expect(screen.getByText(XSS)).toBeInTheDocument();
  });

  it("exposes a single accessible 'view' button", () => {
    render(<ProductCard product={product} onOpen={() => {}} />);
    expect(screen.getByRole("button", { name: /view redken/i })).toBeInTheDocument();
  });
});
