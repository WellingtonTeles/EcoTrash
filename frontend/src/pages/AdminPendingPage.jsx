import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAppStore } from "../store/app-store";
import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";
import AdSlot from "../components/AdSlot";

export default function AdminPendingPage() {
  const currentUser = useAppStore((state) => state.currentUser);
  const pendingPoints = useAppStore((state) => state.pendingPoints);
  const pendingPointsLoading = useAppStore((state) => state.pendingPointsLoading);
  const adminAuditLogs = useAppStore((state) => state.adminAuditLogs);
  const adminAuditLoading = useAppStore((state) => state.adminAuditLoading);
  const loadPendingPoints = useAppStore((state) => state.loadPendingPoints);
  const approvePendingPoint = useAppStore((state) => state.approvePendingPoint);
  const rejectPendingPoint = useAppStore((state) => state.rejectPendingPoint);
  const loadAdminAuditLogs = useAppStore((state) => state.loadAdminAuditLogs);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") return;
    Promise.all([loadPendingPoints(), loadAdminAuditLogs(50)]).catch((err) =>
      setError(err.message)
    );
  }, [currentUser, loadAdminAuditLogs, loadPendingPoints]);

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <section className="page">
        <ErrorState
          title="Acesso restrito"
          message="Somente administradores podem gerenciar pontos pendentes."
        />
        <Link to="/perfil" className="btn ghost">
          Voltar ao perfil
        </Link>
      </section>
    );
  }

  if (pendingPointsLoading) {
    return <LoadingState label="Carregando pontos pendentes..." />;
  }

  async function handleModeration(action, pointId) {
    setBusyId(pointId);
    setError(null);
    try {
      if (action === "approve") await approvePendingPoint(pointId);
      else await rejectPendingPoint(pointId);
      await loadAdminAuditLogs(50);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="page animate-fade-in">
      <h2>Gerenciamento de pontos pendentes</h2>
      <p style={{ color: "var(--eco-text-muted)" }}>
        Todo ponto cadastrado entra como pendente e só fica público após aprovação.
      </p>

      {error ? <ErrorState title="Falha na moderação" message={error} onRetry={() => setError(null)} /> : null}

      {pendingPoints.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">✅</span>
          <p>Nenhum ponto pendente no momento.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {pendingPoints.map((point) => (
            <article key={point.id} className="card">
              <strong>{point.name}</strong>
              <p>{point.address}</p>
              <small>Categorias: {point.categories.join(", ")}</small>
              <div className="actions" style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="btn primary"
                  disabled={busyId === point.id}
                  onClick={() => handleModeration("approve", point.id)}
                >
                  Aprovar
                </button>
                <button
                  type="button"
                  className="btn danger"
                  disabled={busyId === point.id}
                  onClick={() => handleModeration("reject", point.id)}
                >
                  Rejeitar
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <section className="card">
        <h3>Logs de auditoria</h3>
        {adminAuditLoading ? (
          <LoadingState label="Carregando logs..." />
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            {adminAuditLogs.slice(0, 12).map((log) => (
              <div key={log.id} style={{ borderBottom: "1px solid var(--eco-border)", paddingBottom: 8 }}>
                <strong>{log.action}</strong>
                <p style={{ margin: "2px 0", color: "var(--eco-text-muted)" }}>
                  {log.actorEmail || "sistema"} • {new Date(log.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <AdSlot placement="admin-bottom" />
    </section>
  );
}
