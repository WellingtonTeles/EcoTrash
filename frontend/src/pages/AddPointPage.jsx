import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppStore } from "../store/app-store";
import ErrorState from "../components/ErrorState";
import AdSlot from "../components/AdSlot";

export default function AddPointPage() {
  const navigate = useNavigate();
  const categories = useAppStore((state) => state.categories);
  const currentUser = useAppStore((state) => state.currentUser);
  const submitPointForApproval = useAppStore((state) => state.submitPointForApproval);

  const [form, setForm] = useState({
    name: "",
    address: "",
    latitude: "",
    longitude: "",
    categorias: [],
    horario: "",
    observacoes: "",
  });
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  function handleField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function toggleCategory(slug) {
    setForm((prev) => ({
      ...prev,
      categorias: prev.categorias.includes(slug)
        ? prev.categorias.filter((s) => s !== slug)
        : [...prev.categorias, slug],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      await submitPointForApproval({
        name: form.name,
        address: form.address,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        openingHours: form.horario || null,
        categorySlugs: form.categorias,
      });
      setSubmitting(false);
      setSuccess(true);
    } catch (error) {
      setSubmitting(false);
      setSubmitError(error.message);
    }
  }

  if (!currentUser) {
    return (
      <section className="page animate-fade-in" style={{ alignItems: "center", textAlign: "center", paddingTop: 40 }}>
        <h2>Login obrigatório para cadastrar pontos</h2>
        <p style={{ color: "var(--eco-text-muted)" }}>
          Apenas usuários autenticados podem enviar novos pontos para aprovação.
        </p>
        <Link className="btn primary" to="/auth/login">
          Entrar agora
        </Link>
      </section>
    );
  }

  if (success) {
    return (
      <section className="page animate-fade-in" style={{ alignItems: "center", textAlign: "center", paddingTop: 48 }}>
        <div style={{ fontSize: "4rem" }}>🎉</div>
        <h2>Ponto enviado!</h2>
        <p style={{ maxWidth: 280, margin: "0 auto" }}>
          Seu ponto foi cadastrado com status <strong style={{ color: "var(--eco-warning)" }}>pendente</strong> e será revisado pela nossa equipe.
        </p>
        <div className="actions" style={{ justifyContent: "center" }}>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              setSuccess(false);
              setForm({
                name: "",
                address: "",
                latitude: "",
                longitude: "",
                categorias: [],
                horario: "",
                observacoes: "",
              });
              setStep(1);
            }}
          >
            Cadastrar outro
          </button>
          <button type="button" className="btn ghost" onClick={() => navigate("/perfil")}>
            Ver meus pontos
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="page animate-fade-in">

      {/* Header */}
      <div className="page-header">
        <p className="section-title" style={{ marginBottom: 6 }}>Contribua com a comunidade</p>
        <h2>Cadastrar ponto de coleta</h2>
        <p style={{ fontSize: "var(--eco-text-sm)", marginTop: 6 }}>
          Pontos cadastrados ficam como <span className="badge badge-warning">pendente</span> até aprovação.
        </p>
      </div>

      {/* Step indicator */}
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        {[1, 2].map((s) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 8, flex: s < 2 ? 1 : 0 }}>
            <div
              style={{
                width: 28, height: 28,
                borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 700, fontSize: "var(--eco-text-xs)",
                background: step >= s ? "var(--eco-gradient-primary)" : "var(--eco-surface-raised)",
                color: step >= s ? "#fff" : "var(--eco-text-muted)",
                border: `2px solid ${step >= s ? "transparent" : "var(--eco-border)"}`,
                flexShrink: 0,
                transition: "all 0.3s ease",
              }}
            >
              {step > s ? "✓" : s}
            </div>
            {s < 2 && (
              <div
                style={{
                  flex: 1, height: 2,
                  background: step > s ? "var(--eco-green-400)" : "var(--eco-border)",
                  borderRadius: 4,
                  transition: "background 0.3s ease",
                }}
              />
            )}
          </div>
        ))}
        <span
          style={{
            fontSize: "var(--eco-text-xs)", color: "var(--eco-text-muted)",
            fontWeight: 600, marginLeft: 8,
          }}
        >
          {step === 1 ? "Localização" : "Detalhes"}
        </span>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {submitError ? (
          <ErrorState title="Falha ao enviar ponto" message={submitError} onRetry={() => setSubmitError(null)} />
        ) : null}

        {step === 1 && (
          <>
            <div className="form-group">
              <label className="form-label" htmlFor="ap-name">
                Nome do local <span style={{ color: "var(--eco-error)" }}>*</span>
              </label>
              <input
                id="ap-name"
                type="text"
                className="form-input"
                placeholder="Ex: Ponto Verde Bairro X"
                value={form.name}
                onChange={(e) => handleField("name", e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ap-address">
                Endereço completo <span style={{ color: "var(--eco-error)" }}>*</span>
              </label>
              <input
                id="ap-address"
                type="text"
                className="form-input"
                placeholder="Rua, número, bairro, cidade"
                value={form.address}
                onChange={(e) => handleField("address", e.target.value)}
                required
              />
              <span style={{ fontSize: "var(--eco-text-xs)", color: "var(--eco-text-muted)" }}>
                💡 Em breve: busca automática por endereço com Places API
              </span>
            </div>

            <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}>
              <div className="form-group">
                <label className="form-label" htmlFor="ap-lat">
                  Latitude <span style={{ color: "var(--eco-error)" }}>*</span>
                </label>
                <input
                  id="ap-lat"
                  type="number"
                  step="0.000001"
                  className="form-input"
                  placeholder="-23.550520"
                  value={form.latitude}
                  onChange={(e) => handleField("latitude", e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ap-lng">
                  Longitude <span style={{ color: "var(--eco-error)" }}>*</span>
                </label>
                <input
                  id="ap-lng"
                  type="number"
                  step="0.000001"
                  className="form-input"
                  placeholder="-46.633308"
                  value={form.longitude}
                  onChange={(e) => handleField("longitude", e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <p className="form-label">
                Horário de funcionamento <span className="form-label-hint">(opcional)</span>
              </p>
              <input
                type="text"
                className="form-input"
                placeholder="Ex: Seg–Sex 08h–18h, Sáb 08h–12h"
                value={form.horario}
                onChange={(e) => handleField("horario", e.target.value)}
              />
            </div>

            <button
              type="button"
              className="btn primary large full-width"
              disabled={!form.name || !form.address || !form.latitude || !form.longitude}
              onClick={() => setStep(2)}
            >
              Próximo → Categorias
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="form-group">
              <p className="form-label">
                Categorias aceitas <span style={{ color: "var(--eco-error)" }}>*</span>
                <span className="form-label-hint"> — selecione ao menos uma</span>
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
                {categories.map((cat) => {
                  const selected = form.categorias.includes(cat.slug);
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => toggleCategory(cat.slug)}
                      style={{
                        border: `2px solid ${selected ? cat.colorHex : "var(--eco-border)"}`,
                        borderRadius: "var(--eco-radius-full)",
                        padding: "8px 14px",
                        fontSize: "var(--eco-text-sm)",
                        fontWeight: 700,
                        cursor: "pointer",
                        fontFamily: "var(--eco-font)",
                        background: selected ? `${cat.colorHex}15` : "var(--eco-surface)",
                        color: selected ? cat.colorHex : "var(--eco-text-secondary)",
                        display: "flex", alignItems: "center", gap: 6,
                        transition: "all 0.2s ease",
                        transform: selected ? "scale(1.04)" : "scale(1)",
                      }}
                    >
                      {cat.iconEmoji} {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ap-obs">
                Observações <span className="form-label-hint">(opcional)</span>
              </label>
              <textarea
                id="ap-obs"
                className="form-input"
                placeholder="Informações adicionais, restrições, contato..."
                value={form.observacoes}
                onChange={(e) => handleField("observacoes", e.target.value)}
                rows={3}
                style={{ resize: "vertical" }}
              />
            </div>

            <div className="actions">
              <button
                type="button"
                className="btn ghost"
                onClick={() => setStep(1)}
                style={{ flex: 1 }}
              >
                ← Voltar
              </button>
              <button
                type="submit"
                className="btn primary"
                style={{ flex: 2 }}
                disabled={form.categorias.length === 0 || submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2, borderTopColor: "#fff", borderColor: "rgba(255,255,255,0.3)" }} />
                    Enviando...
                  </>
                ) : "Enviar ponto 🌱"}
              </button>
            </div>
          </>
        )}
      </form>
      <AdSlot placement="add-point-bottom" />
    </section>
  );
}
