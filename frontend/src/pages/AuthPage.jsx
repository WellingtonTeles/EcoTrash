import { useState } from "react";
import { Link } from "react-router-dom";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  }

  return (
    <div className="auth-page">
      {/* Hero */}
      <div className="auth-hero">
        <div className="auth-logo-big" aria-hidden="true">🌿</div>
        <div>
          <h1
            style={{
              fontSize: "var(--eco-text-3xl)",
              fontWeight: 800,
              color: "var(--eco-text-primary)",
              letterSpacing: "-0.5px",
              lineHeight: 1.1,
            }}
          >
            <span style={{ color: "var(--eco-green-700)" }}>Eco</span>Trash
          </h1>
          <p
            style={{
              fontSize: "var(--eco-text-base)",
              color: "var(--eco-text-secondary)",
              marginTop: 8,
            }}
          >
            Descarte inteligente, planeta mais saudável.
          </p>
        </div>
      </div>

      {/* Auth Card */}
      <div className="auth-card">
        {/* Tab switcher */}
        <div
          style={{
            display: "flex",
            background: "var(--eco-surface-raised)",
            borderRadius: "var(--eco-radius-md)",
            padding: 4,
          }}
        >
          {[
            { key: "login", label: "Entrar" },
            { key: "signup", label: "Criar conta" },
          ].map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              style={{
                flex: 1,
                padding: "10px",
                border: "none",
                borderRadius: "var(--eco-radius-sm)",
                cursor: "pointer",
                fontFamily: "var(--eco-font)",
                fontSize: "var(--eco-text-sm)",
                fontWeight: 700,
                transition: "all 0.2s ease",
                background: mode === key ? "var(--eco-surface)" : "transparent",
                color: mode === key ? "var(--eco-green-700)" : "var(--eco-text-muted)",
                boxShadow: mode === key ? "var(--eco-shadow-sm)" : "none",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Google button */}
        <button type="button" className="btn-google">
          <svg className="btn-google-icon" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Continuar com Google
        </button>

        <div className="divider-or">ou</div>

        {/* Email form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="auth-email">
              E-mail
            </label>
            <input
              id="auth-email"
              type="email"
              className="form-input"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">
              Senha
              {mode === "login" && (
                <Link
                  to="/esqueci-senha"
                  style={{
                    fontSize: "var(--eco-text-xs)",
                    color: "var(--eco-green-600)",
                    fontWeight: 600,
                    float: "right",
                    textDecoration: "none",
                  }}
                >
                  Esqueci a senha
                </Link>
              )}
            </label>
            <input
              id="auth-password"
              type="password"
              className="form-input"
              placeholder={mode === "signup" ? "Mínimo 8 caracteres" : "Sua senha"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === "signup" ? 8 : undefined}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </div>

          <button
            type="submit"
            className="btn primary large full-width"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2, borderTopColor: "#fff", borderColor: "rgba(255,255,255,0.3)" }} />
                Aguarde...
              </>
            ) : mode === "login" ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            fontSize: "var(--eco-text-xs)",
            color: "var(--eco-text-muted)",
            lineHeight: 1.5,
          }}
        >
          Ao continuar, você concorda com os{" "}
          <Link to="/termos" style={{ color: "var(--eco-green-600)", textDecoration: "none", fontWeight: 600 }}>
            Termos de Uso
          </Link>{" "}
          e a{" "}
          <Link to="/privacidade" style={{ color: "var(--eco-green-600)", textDecoration: "none", fontWeight: 600 }}>
            Política de Privacidade
          </Link>.
        </p>
      </div>
    </div>
  );
}
