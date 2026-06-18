import { describe, it, expect } from "vitest";
import { sanitizePhoneHref, buildMailtoHref, safeImageSrc } from "./safe";

describe("sanitizePhoneHref", () => {
  it("keeps digits and a leading +", () => {
    expect(sanitizePhoneHref("650-252-0327")).toBe("tel:6502520327");
    expect(sanitizePhoneHref("+1 (650) 252-0327")).toBe("tel:+16502520327");
  });
  it("strips any injection attempt", () => {
    expect(sanitizePhoneHref("javascript:alert(1)")).toBe("tel:1");
    expect(sanitizePhoneHref("650<script>")).toBe("tel:650");
  });
});

describe("buildMailtoHref", () => {
  it("percent-encodes subject and body", () => {
    const href = buildMailtoHref("a@b.com", "My order", "1 x Item & more <tag>");
    expect(href.startsWith("mailto:a@b.com?")).toBe(true);
    expect(href).not.toContain(" ");
    expect(href).not.toContain("<tag>");
    expect(href).toContain("subject=My+order");
  });
  it("strips unsafe characters from the address", () => {
    expect(buildMailtoHref('a@b.com"<script>', "s", "b")).toContain("mailto:a@b.comscript");
  });
});

describe("safeImageSrc", () => {
  it("allows local and https sources", () => {
    expect(safeImageSrc("/images/x.jpg")).toBe("/images/x.jpg");
    expect(safeImageSrc("https://cdn.example.com/x.jpg")).toBe("https://cdn.example.com/x.jpg");
    expect(safeImageSrc("//cdn.example.com/x.jpg")).toBe("//cdn.example.com/x.jpg");
  });
  it("rejects dangerous schemes", () => {
    expect(safeImageSrc("javascript:alert(1)")).toBeNull();
    expect(safeImageSrc("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(safeImageSrc("vbscript:msgbox(1)")).toBeNull();
    expect(safeImageSrc("file:///etc/passwd")).toBeNull();
  });
  it("returns null for empty input", () => {
    expect(safeImageSrc(null)).toBeNull();
    expect(safeImageSrc("")).toBeNull();
  });
});
