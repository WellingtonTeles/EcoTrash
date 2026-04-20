export default function ErrorState({ title = "Não foi possível carregar", message, onRetry }) {
  return (
    <section className="state-box error animate-fade-in" role="alert">
      <span className="state-box-icon">⚠️</span>
      <h3>{title}</h3>
      <p>{message || "Verifique sua conexão e tente novamente."}</p>
      {onRetry && (
        <button type="button" className="btn primary" onClick={onRetry}>
          Tentar novamente
        </button>
      )}
    </section>
  );
}
