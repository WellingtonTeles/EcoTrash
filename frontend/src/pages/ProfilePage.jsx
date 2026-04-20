import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAppStore } from "../store/app-store";
import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";
import AdSlot from "../components/AdSlot";

const STATUS_CONFIG = {
  approved: { label: "Aprovado", badge: "badge-success", icon: "✅" },
  pending: { label: "Pendente", badge: "badge-warning", icon: "⏳" },
  rejected: { label: "Rejeitado", badge: "badge-error", icon: "❌" },
};

export default function ProfilePage() {
  const currentUser = useAppStore((state) => state.currentUser);
  const myPoints = useAppStore((state) => state.myPoints);
  const myPointsLoading = useAppStore((state) => state.myPointsLoading);
  const loadMyPoints = useAppStore((state) => state.loadMyPoints);
  const logout = useAppStore((state) => state.logout);
  const [filter, setFilter] = useState("todos");
  const [loadError, setLoadError] = useState(null);
  const totals = useMemo(
    () => ({
      approved: myPoints.filter((p) => p.status === "approved").length,
      pending: myPoints.filter((p) => p.status === "pending").length,
      rejected: myPoints.filter((p) => p.status === "rejected").length,
    }),
    [myPoints]
  );
  const initials = (currentUser?.name || "Usuário")
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase();

  useEffect(() => {
    if (!currentUser) return;
    loadMyPoints().catch((error) => setLoadError(error.message));
  }, [currentUser, loadMyPoints]);

  if (!currentUser) {
    return (
      <section className="page animate-fade-in" style={{ alignItems: "center", textAlign: "center", paddingTop: 48 }}>
        <span style={{ fontSize: "3rem" }}>🔐</span>
        <h2>Entre para ver seu perfil</h2>
        <p style={{ color: "var(--eco-text-secondary)", fontSize: "var(--eco-text-sm)" }}>
          Faça login para acompanhar seus cadastros e estatísticas.
        </p>
        <Link className="btn primary large" to="/auth/login">
          Entrar ou criar conta
        </Link>
      </section>
    );
  }

  const filteredPoints = myPoints.filter((p) => (filter === "todos" ? true : p.status === filter));

  if (myPointsLoading) {
    return <LoadingState label="Carregando perfil..." />;
  }

  return (
    <section className="page animate-fade-in">

      {/* Profile header */}
      <div className="profile-header">
        <div className="profile-avatar" aria-hidden="true">
          {initials}
        </div>
        <div className="profile-info">
          <div className="profile-name">{currentUser.name}</div>
          <div className="profile-email">{currentUser.email}</div>
          <div style={{ marginTop: 6 }}>
            <span
              style={{
                display: "inline-flex", alignItems: "center", gap: 4,
                fontSize: "var(--eco-text-xs)", fontWeight: 700,
                color: "var(--eco-green-700)",
                background: "var(--eco-green-50)",
                border: "1px solid var(--eco-green-200)",
                borderRadius: "var(--eco-radius-full)",
                padding: "2px 10px",
              }}
            >
              🌱 {currentUser.role === "admin" ? "Administrador Eco" : "Colaborador Eco"}
            </span>
          </div>
        </div>
      </div>

      {loadError ? <ErrorState title="Erro ao carregar perfil" message={loadError} onRetry={() => setLoadError(null)} /> : null}

      {/* Stats */}
      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-value">{totals.approved}</span>
          <span className="stat-label">Aprovados</span>
        </div>
        <div className="stat-card">
          <span className="stat-value" style={{ color: "#e65100" }}>{totals.pending}</span>
          <span className="stat-label">Pendentes</span>
        </div>
        <div className="stat-card">
          <span className="stat-value" style={{ color: "var(--eco-text-muted)" }}>{totals.rejected}</span>
          <span className="stat-label">Rejeitados</span>
        </div>
      </div>

      {/* Add point CTA */}
      <Link
        to="/adicionar"
        className="btn primary large full-width"
        style={{ textAlign: "center" }}
      >
        📍 Cadastrar novo ponto
      </Link>

      {currentUser.role === "admin" ? (
        <Link to="/admin/pendentes" className="btn ghost full-width" style={{ textAlign: "center" }}>
          🛡️ Gerenciar pontos pendentes
        </Link>
      ) : null}

      {/* Points list */}
      <div>
        <div
          style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: 12,
          }}
        >
          <p className="section-title">Meus pontos</p>
          <div style={{ display: "flex", gap: 6 }}>
            {["todos", "approved", "pending", "rejected"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                style={{
                  border: `1.5px solid ${filter === f ? "var(--eco-green-500)" : "var(--eco-border)"}`,
                  borderRadius: "var(--eco-radius-full)",
                  padding: "4px 10px",
                  fontSize: "var(--eco-text-xs)",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "var(--eco-font)",
                  background: filter === f ? "var(--eco-green-50)" : "var(--eco-surface)",
                  color: filter === f ? "var(--eco-green-700)" : "var(--eco-text-muted)",
                  transition: "all 0.2s ease",
                }}
              >
                {f === "todos" ? "todos" : STATUS_CONFIG[f].label}
              </button>
            ))}
          </div>
        </div>

        {filteredPoints.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon">📭</span>
            <p style={{ color: "var(--eco-text-secondary)", fontSize: "var(--eco-text-sm)" }}>
              Nenhum ponto com esse status.
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {filteredPoints.map((point) => {
              const cfg = STATUS_CONFIG[point.status];
              return (
                <div key={point.id} className="point-list-item">
                  <div className="point-list-icon">
                    {point.categorias[0]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700, fontSize: "var(--eco-text-sm)",
                        color: "var(--eco-text-primary)", marginBottom: 2,
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      }}
                    >
                      {point.name}
                    </div>
                    <div style={{ fontSize: "var(--eco-text-xs)", color: "var(--eco-text-muted)" }}>
                      {point.address}
                    </div>
                    <div style={{ marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                      <span className={`badge ${cfg?.badge || "badge-warning"}`}>
                        {cfg.icon} {cfg.label}
                      </span>
                      <span style={{ fontSize: "var(--eco-text-xs)", color: "var(--eco-text-muted)" }}>
                        {point.data}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <section className="card">
        <h3 style={{ marginBottom: 6 }}>💚 Doações</h3>
        <p style={{ color: "var(--eco-text-muted)", marginBottom: 10 }}>
          mantenha esse projeto ativo, colabore com o desenvolvedor
        </p>
        <button type="button" className="btn primary">
          Apoiar o projeto
        </button>
      </section>

      <AdSlot placement="profile-bottom" />

      <button type="button" className="btn danger full-width" style={{ marginTop: 8 }} onClick={logout}>
        Sair da conta
      </button>

    </section>
  );
}
