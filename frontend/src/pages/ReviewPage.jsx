import { Link } from "react-router-dom";
import { useAppStore } from "../store/app-store";

export default function ReviewPage() {
  const categories = useAppStore((state) => state.categories);
  const selectedCategorySlug = useAppStore((state) => state.selectedCategorySlug);
  const selectedPointByCategory = useAppStore((state) => state.selectedPointByCategory);

  const category = categories.find((item) => item.slug === selectedCategorySlug);
  const point = selectedPointByCategory[selectedCategorySlug];

  if (!category || !point) {
    return (
      <section className="page">
        <h2>Nenhum ponto selecionado</h2>
        <p>Escolha uma categoria e um ponto para concluir o fluxo.</p>
        <Link className="btn primary" to="/categorias">
          Ir para categorias
        </Link>
      </section>
    );
  }

  return (
    <section className="page">
      <h2>Resumo da selecao</h2>
      <article className="card summary-card">
        <h3 style={{ color: category.colorHex }}>
          <span aria-hidden="true">{category.iconEmoji}</span> {category.name}
        </h3>
        <p>
          <strong>Ponto:</strong> {point.name}
        </p>
        <p>
          <strong>Endereco:</strong> {point.address}
        </p>
        {point.openingHours ? (
          <p>
            <strong>Horario:</strong> {point.openingHours}
          </p>
        ) : null}
      </article>

      <div className="actions">
        <Link className="btn ghost" to={`/categorias/${category.slug}/pontos`}>
          Alterar ponto
        </Link>
        <Link className="btn primary" to="/">
          Concluir
        </Link>
      </div>
    </section>
  );
}
