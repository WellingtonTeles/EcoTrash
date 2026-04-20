import { describe, expect, it } from "vitest";
import { isEmbeddedWebView, normalizeGoogleAuthErrorMessage } from "./gsi-utils";

describe("gsi-utils", () => {
  it("detecta webview por user-agent", () => {
    expect(
      isEmbeddedWebView(
        "Mozilla/5.0 (Linux; Android 10; wv) AppleWebKit/537.36 Chrome/128.0 Mobile Safari/537.36"
      )
    ).toBe(true);
    expect(isEmbeddedWebView("Mozilla/5.0 Chrome/128.0 Safari/537.36")).toBe(false);
  });

  it("normaliza mensagens de erro comuns do Google Sign-In", () => {
    expect(
      normalizeGoogleAuthErrorMessage("The given origin is not allowed for the given client ID.")
    ).toMatch(/Origem não autorizada/i);
    expect(normalizeGoogleAuthErrorMessage("Google Sign In does not support web view.")).toMatch(
      /não suporta WebView/i
    );
    expect(normalizeGoogleAuthErrorMessage("Token expired")).toMatch(/expirada/i);
  });
});
