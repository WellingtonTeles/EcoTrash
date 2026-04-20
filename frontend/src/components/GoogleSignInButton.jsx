import { useEffect, useRef } from "react";
import {
  isEmbeddedWebView,
  normalizeGoogleAuthErrorMessage,
} from "../lib/google/gsi-utils";

const GOOGLE_SCRIPT_SRC = "https://accounts.google.com/gsi/client";
const GSI_GLOBAL_KEY = "__ECOTRASH_GSI_INITIALIZED_CLIENT_ID__";

function loadGoogleScript() {
  const existing = document.querySelector(`script[src="${GOOGLE_SCRIPT_SRC}"]`);
  if (existing) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GOOGLE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Falha ao carregar SDK Google."));
    document.head.appendChild(script);
  });
}

async function waitForGoogleIdentity(maxWaitMs = 5000, stepMs = 100) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    if (window.google?.accounts?.id) return true;
    await new Promise((resolve) => setTimeout(resolve, stepMs));
  }
  return false;
}

export default function GoogleSignInButton({ onCredential, onError }) {
  const containerRef = useRef(null);
  const initializedRef = useRef(false);
  const onCredentialRef = useRef(onCredential);
  const onErrorRef = useRef(onError);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    onCredentialRef.current = onCredential;
    onErrorRef.current = onError;
  }, [onCredential, onError]);

  useEffect(() => {
    let cancelled = false;
    async function setup() {
      if (!clientId) {
        onErrorRef.current?.("VITE_GOOGLE_CLIENT_ID não configurado no frontend.");
        return;
      }
      if (isEmbeddedWebView(navigator.userAgent || "")) {
        onErrorRef.current?.(
          "Google Sign-In não suporta WebView. Abra o app no navegador (Chrome/Safari) ou use autenticação nativa no mobile."
        );
        return;
      }
      try {
        await loadGoogleScript();
        if (cancelled) return;
        const ready = await waitForGoogleIdentity();
        if (!ready) {
          throw new Error("SDK Google indisponível. Verifique bloqueadores de script e conexão.");
        }

        const alreadyInitialized =
          window[GSI_GLOBAL_KEY] === clientId || initializedRef.current;
        if (!alreadyInitialized) {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: (response) => {
              if (!response?.credential) {
                onErrorRef.current?.("Não foi possível obter credencial Google.");
                return;
              }
              onCredentialRef.current?.(response.credential);
            },
            auto_select: false,
            cancel_on_tap_outside: true,
          });
          window[GSI_GLOBAL_KEY] = clientId;
          initializedRef.current = true;
        }

        if (containerRef.current) {
          containerRef.current.innerHTML = "";
          window.google.accounts.id.renderButton(containerRef.current, {
            theme: "outline",
            size: "large",
            shape: "pill",
            text: "continue_with",
            width: 320,
          });
        }
      } catch (error) {
        onErrorRef.current?.(
          normalizeGoogleAuthErrorMessage(error?.message || "Falha ao inicializar login Google.")
        );
      }
    }
    setup();
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  return <div ref={containerRef} style={{ display: "flex", justifyContent: "center" }} />;
}
