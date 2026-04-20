import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAppStore } from "../store/app-store";
import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";

export default function CategoriesPage() {
  const categories = useAppStore((state) => state.categories);
  const categoriesLoading = useAppStore((state) => state.categoriesLoading);
  const categoriesError = useAppStore((state) => state.categoriesError);
  const loadCategories = useAppStore((state) => state.loadCategories);
  const selectCategory = useAppStore((state) => state.selectCategory);

  useEffect(() => {
    if (!categories.length) loadCategories();
  }, [categories.length, loadCategories]);

  if (categoriesLoading) return <LoadingState label="Carregando categorias..." />;
  if (categoriesError) {
    return (
      <ErrorState
        title="Falha ao carregar categorias"
        message={categoriesError}
        onRetry={loadCategories}
      />
    );
  }

  return (
    <section className="page animate-fade-in">

      <div className="page-header">
        <p className="section-title" style={{ marginBottom: 6 }}>Selecione uma categoria</p>
        <h2>Onde descartar seu resíduo?</h2>
        <p style={{ marginTop: 6, fontSize: "var(--eco-text-sm)" }}>
          Cada categoria leva você aos pontos de coleta adequados.
        </p>
      </div>

      <div className="grid categories-grid">
        {categories.map((category) => (
          <Link
            key={category.slug}
            to={`/categorias/${category.slug}/pontos`}
            className="card category-card"
            style={{
              borderColor: category.colorHex,
              borderWidth: "2px",
              background: `${category.colorHex}0d`,
            }}
            onClick={() => selectCategory(category.slug)}
          >
            <span className="emoji" aria-hidden="true">{category.iconEmoji}</span>
            <strong style={{ color: category.colorHex }}>{category.name}</strong>
            <small>{category.description || category.slug}</small>
          </Link>
        ))}
      </div>

      <p style={{ fontSize: "var(--eco-text-xs)", color: "var(--eco-text-muted)", textAlign: "center" }}>
        {categories.length} categorias disponíveis • Dados da API EcoTrash
      </p>

    </section>
  );
}
