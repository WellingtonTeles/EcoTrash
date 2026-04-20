import { Link } from "react-router-dom";
import { useMemo } from "react";
import { useAppStore } from "../store/app-store";
import AdSlot from "../components/AdSlot";

export default function HomePage() {
  const categories = useAppStore((state) => state.categories);
  const preview = useMemo(() => categories.slice(0, 7), [categories]);

  return (
    <section className="page animate-fade-in">

      {/* Hero */}
      <div className="hero-block">
        <span className="hero-eyebrow">♻️ Descarte consciente</span>
        <h1 className="hero-title">
          Encontre o descarte <span>certo</span> para cada resíduo
        </h1>
        <p className="hero-desc">
          Busque por categoria, veja pontos de coleta próximos e contribua com o meio ambiente.
        </p>
        <div className="actions">
          <Link className="btn primary large" to="/categorias">
            Ver categorias
          </Link>
          <Link className="btn ghost large" to="/mapa">
            Abrir mapa
          </Link>
        </div>
      </div>

      {/* Category chips */}
      {preview.length > 0 && (
        <div>
          <p className="section-title" style={{ marginBottom: "12px" }}>Categorias em destaque</p>
          <div className="chips-row" aria-label="Categorias em destaque">
            {preview.map((category) => (
              <Link
                key={category.slug}
                to={`/categorias/${category.slug}/pontos`}
                className="chip"
                style={{ borderColor: category.colorHex, color: category.colorHex }}
              >
                <span aria-hidden="true">{category.iconEmoji}</span>
                {category.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div>
        <p className="section-title" style={{ marginBottom: "12px" }}>Ações rápidas</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <Link
            to="/descarte-consciente"
            className="card"
            style={{ display: "flex", alignItems: "center", gap: "16px", padding: "16px" }}
          >
            <div
              style={{
                width: 44, height: 44, borderRadius: "12px",
                background: "linear-gradient(135deg, #43a047, #2e7d32)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.3rem", flexShrink: 0
              }}
            >
              🌍
            </div>
            <div>
              <div style={{ fontWeight: "700", fontSize: "var(--eco-text-base)", color: "var(--eco-text-primary)" }}>
                Aprender descarte consciente
              </div>
              <div style={{ fontSize: "var(--eco-text-sm)", color: "var(--eco-text-muted)" }}>
                Dicas práticas para descartar corretamente
              </div>
            </div>
            <svg
              style={{ width: 18, height: 18, strokeWidth: 2, marginLeft: "auto", color: "var(--eco-text-muted)", flexShrink: 0 }}
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </Link>

          <Link
            to="/adicionar"
            className="card"
            style={{ display: "flex", alignItems: "center", gap: "16px", padding: "16px" }}
          >
            <div
              style={{
                width: 44, height: 44, borderRadius: "12px",
                background: "var(--eco-gradient-primary)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.3rem", flexShrink: 0
              }}
            >
              📍
            </div>
            <div>
              <div style={{ fontWeight: "700", fontSize: "var(--eco-text-base)", color: "var(--eco-text-primary)" }}>
                Cadastrar novo ponto
              </div>
              <div style={{ fontSize: "var(--eco-text-sm)", color: "var(--eco-text-muted)" }}>
                Contribua adicionando um local de descarte
              </div>
            </div>
            <svg
              style={{ width: 18, height: 18, strokeWidth: 2, marginLeft: "auto", color: "var(--eco-text-muted)", flexShrink: 0 }}
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </Link>

          <Link
            to="/mapa"
            className="card"
            style={{ display: "flex", alignItems: "center", gap: "16px", padding: "16px" }}
          >
            <div
              style={{
                width: 44, height: 44, borderRadius: "12px",
                background: "linear-gradient(135deg, #0288d1, #0277bd)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.3rem", flexShrink: 0
              }}
            >
              🗺️
            </div>
            <div>
              <div style={{ fontWeight: "700", fontSize: "var(--eco-text-base)", color: "var(--eco-text-primary)" }}>
                Ver pontos no mapa
              </div>
              <div style={{ fontSize: "var(--eco-text-sm)", color: "var(--eco-text-muted)" }}>
                Localize pontos perto de você
              </div>
            </div>
            <svg
              style={{ width: 18, height: 18, strokeWidth: 2, marginLeft: "auto", color: "var(--eco-text-muted)", flexShrink: 0 }}
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Eco tip */}
      <div
        className="card summary-card"
        style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}
      >
        <span style={{ fontSize: "1.5rem" }}>💡</span>
        <div>
          <div style={{ fontWeight: "700", fontSize: "var(--eco-text-sm)", color: "var(--eco-green-700)", marginBottom: 4 }}>
            Você sabia?
          </div>
          <p style={{ fontSize: "var(--eco-text-sm)", color: "var(--eco-text-secondary)" }}>
            Reciclar 1 tonelada de papel salva 17 árvores e economiza 26 mil litros de água.
          </p>
        </div>
      </div>

      <AdSlot placement="home-bottom" />

    </section>
  );
}
