export function isEmbeddedWebView(userAgent = "") {
  return /(wv|WebView|FBAN|FBAV|Instagram|Line)/i.test(userAgent || "");
}

export function normalizeGoogleAuthErrorMessage(message = "") {
  const msg = String(message || "");
  const lower = msg.toLowerCase();
  if (lower.includes("origin") && lower.includes("not allowed")) {
    return "Origem não autorizada no Google Cloud OAuth. Cadastre http://localhost:5173 em Authorized JavaScript origins.";
  }
  if (lower.includes("web view")) {
    return "Google Sign-In não suporta WebView. Abra em navegador externo (Chrome/Safari).";
  }
  if (lower.includes("expired")) {
    return "Credencial Google expirada. Tente autenticar novamente.";
  }
  return msg || "Falha ao inicializar login Google.";
}
