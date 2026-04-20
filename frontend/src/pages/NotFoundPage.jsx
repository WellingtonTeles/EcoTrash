import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="page">
      <h2>Pagina nao encontrada</h2>
      <p>O caminho informado nao existe no fluxo atual.</p>
      <Link className="btn primary" to="/">
        Voltar para inicio
      </Link>
    </section>
  );
}
