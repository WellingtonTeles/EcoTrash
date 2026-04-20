import { Link, useNavigate } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { useAppStore } from "../store/app-store";
import ErrorState from "../components/ErrorState";
import AdSlot from "../components/AdSlot";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { signInWithGoogleNative } from "../lib/native/google-auth";

export default function RegisterPage() {
  const navigate = useNavigate();
  const authWithGoogleCredential = useAppStore((state) => state.authWithGoogleCredential);
  const authLoading = useAppStore((state) => state.authLoading);
  const authError = useAppStore((state) => state.authError);
  const clearAuthError = useAppStore((state) => state.clearAuthError);
  const setAuthError = useAppStore((state) => state.setAuthError);
  const isNative = ["android", "ios"].includes(Capacitor.getPlatform());

  async function handleGoogleCredential(credential) {
    clearAuthError();
    const result = await authWithGoogleCredential(credential);
    if (result.ok) {
      navigate("/perfil");
    }
  }

  function handleGoogleError(message) {
    setAuthError(message);
  }

  async function handleNativeGoogleSignIn() {
    clearAuthError();
    try {
      const nativePayload = await signInWithGoogleNative();
      const result = await authWithGoogleCredential(nativePayload);
      if (result.ok) {
        navigate("/perfil");
      }
    } catch (error) {
      setAuthError(error.message || "Falha no cadastro Google nativo.");
    }
  }

  return (
    <>
      <div className="auth-hero">
        <div className="auth-logo-big" aria-hidden="true">
          🌱
        </div>
        <div>
          <h1 className="hero-title">Criar Conta</h1>
          <p className="hero-desc">Cadastre-se para colaborar com o descarte consciente.</p>
        </div>
      </div>

      <section className="auth-card animate-fade-in">
        {authError ? (
          <ErrorState title="Falha no cadastro" message={authError} onRetry={clearAuthError} />
        ) : null}
        <p style={{ textAlign: "center", color: "var(--eco-text-muted)" }}>
          O cadastro é feito exclusivamente com conta Google.
        </p>
        {isNative ? (
          <button type="button" className="btn-google" onClick={handleNativeGoogleSignIn}>
            Criar conta com Google (nativo)
          </button>
        ) : (
          <GoogleSignInButton onCredential={handleGoogleCredential} onError={handleGoogleError} />
        )}
        <button type="button" className="btn ghost full-width" disabled={authLoading}>
          {authLoading ? "Validando conta Google..." : "Aguardando autenticação Google"}
        </button>

        <AdSlot placement="auth-register-bottom" />

        <p style={{ textAlign: "center", fontSize: "var(--eco-text-sm)", color: "var(--eco-text-muted)" }}>
          Já possui conta?{" "}
          <Link to="/auth/login" style={{ color: "var(--eco-green-700)", fontWeight: 700 }}>
            Entrar
          </Link>
        </p>
      </section>
    </>
  );
}
