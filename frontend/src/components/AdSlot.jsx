import { Capacitor } from "@capacitor/core";

export default function AdSlot({ placement = "default" }) {
  const platform = Capacitor.getPlatform();
  const provider = platform === "ios" ? "Apple/Ad Network" : "Google Ads";

  return (
    <aside
      className="card"
      style={{
        borderStyle: "dashed",
        background: "var(--eco-surface-raised)",
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
      aria-label={`Espaco de anuncio ${placement}`}
    >
      <strong style={{ fontSize: "var(--eco-text-sm)" }}>Espaço de anúncio</strong>
      <small style={{ color: "var(--eco-text-muted)" }}>
        Gerenciamento automático por plataforma: {provider}
      </small>
      <small style={{ color: "var(--eco-text-muted)" }}>Posição: {placement}</small>
    </aside>
  );
}
