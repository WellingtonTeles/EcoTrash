export default function LoadingState({ label = "Carregando..." }) {
  return (
    <div
      className="state-box animate-fade-in"
      role="status"
      aria-live="polite"
      style={{ border: "none", background: "transparent", padding: "48px 24px" }}
    >
      <div
        style={{
          width: 52, height: 52,
          borderRadius: "50%",
          background: "var(--eco-green-50)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        <div className="spinner" />
      </div>
      <p style={{ fontSize: "var(--eco-text-sm)", color: "var(--eco-text-muted)", fontWeight: 600 }}>
        {label}
      </p>
    </div>
  );
}
