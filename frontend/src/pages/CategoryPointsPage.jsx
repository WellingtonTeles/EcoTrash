import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAppStore } from "../store/app-store";
import { getCurrentUserLocation } from "../lib/native/location";
import { openInGoogleMaps } from "../lib/native/maps";
import { haversineDistanceKm } from "../lib/utils/distance";
import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";
import NativeMapPreview from "../components/NativeMapPreview";

export default function CategoryPointsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const categories = useAppStore((state) => state.categories);
  const pointsByCategory = useAppStore((state) => state.pointsByCategory);
  const pointsLoadingByCategory = useAppStore((state) => state.pointsLoadingByCategory);
  const pointsErrorByCategory = useAppStore((state) => state.pointsErrorByCategory);
  const loadPointsForCategory = useAppStore((state) => state.loadPointsForCategory);
  const retryPointsForCategory = useAppStore((state) => state.retryPointsForCategory);
  const selectPoint = useAppStore((state) => state.selectPoint);
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState(null);

  const category = useMemo(
    () => categories.find((item) => item.slug === slug),
    [categories, slug]
  );
  const points = useMemo(() => pointsByCategory[slug] || [], [pointsByCategory, slug]);
  const pointsWithDistance = useMemo(() => {
    if (!userLocation) return points;
    return [...points]
      .map((point) => ({
        ...point,
        distanceKm: haversineDistanceKm(userLocation, {
          latitude: Number(point.latitude),
          longitude: Number(point.longitude),
        }),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [points, userLocation]);
  const highlightedPoint = pointsWithDistance[0];

  useEffect(() => {
    if (slug) loadPointsForCategory(slug);
  }, [slug, loadPointsForCategory]);

  async function handleLocateUser() {
    setLocating(true);
    setLocationError(null);
    try {
      const location = await getCurrentUserLocation();
      setUserLocation(location);
    } catch (error) {
      setLocationError(error.message);
    } finally {
      setLocating(false);
    }
  }

  if (!category) {
    return (
      <ErrorState
        title="Categoria não encontrada"
        message="Retorne para a lista e escolha uma categoria válida."
      />
    );
  }

  if (pointsLoadingByCategory[slug]) {
    return <LoadingState label={`Carregando pontos de ${category.name}...`} />;
  }

  if (pointsErrorByCategory[slug]) {
    return (
      <ErrorState
        title="Falha ao buscar pontos"
        message={pointsErrorByCategory[slug]}
        onRetry={() => retryPointsForCategory(slug)}
      />
    );
  }

  return (
    <section className="page animate-fade-in">

      {/* Category header */}
      <div
        className="card"
        style={{
          borderColor: category.colorHex,
          borderWidth: 2,
          background: `${category.colorHex}0d`,
          display: "flex",
          alignItems: "center",
          gap: "14px",
          padding: "16px",
        }}
      >
        <span style={{ fontSize: "2.2rem" }} aria-hidden="true">{category.iconEmoji}</span>
        <div>
          <h2 style={{ color: category.colorHex, fontSize: "var(--eco-text-xl)" }}>
            {category.name}
          </h2>
          <p style={{ fontSize: "var(--eco-text-sm)" }}>
            {pointsWithDistance.length} ponto{pointsWithDistance.length !== 1 ? "s" : ""} encontrado{pointsWithDistance.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {/* Locate button */}
      <div className="actions">
        <button
          type="button"
          className="btn ghost"
          onClick={handleLocateUser}
          disabled={locating}
          style={{ flex: 1 }}
        >
          {locating ? (
            <>
              <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
              Obtendo localização...
            </>
          ) : (
            <>📍 Usar minha localização</>
          )}
        </button>
      </div>

      {locationError && (
        <small className="location-error">⚠️ {locationError}</small>
      )}
      {userLocation && (
        <small className="location-ok">
          ✅ Localização ativa · ordenado por distância
        </small>
      )}

      {/* Map preview */}
      <NativeMapPreview point={highlightedPoint} userLocation={userLocation} />

      {/* Points list */}
      {pointsWithDistance.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">🗑️</span>
          <h3 style={{ fontSize: "var(--eco-text-lg)", fontWeight: 700 }}>Nenhum ponto encontrado</h3>
          <p style={{ fontSize: "var(--eco-text-sm)", color: "var(--eco-text-secondary)" }}>
            Ainda não há pontos aprovados para essa categoria.
          </p>
          <Link className="btn primary" to="/adicionar">
            Cadastrar ponto
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {pointsWithDistance.map((point, idx) => (
            <article key={point.id} className="card point-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    {idx === 0 && userLocation && (
                      <span className="badge badge-success">⭐ Mais próximo</span>
                    )}
                  </div>
                  <strong>{point.name}</strong>
                  <p style={{ marginTop: 4 }}>{point.address}</p>
                </div>
                {point.distanceKm != null && (
                  <span className="distance-pill">
                    📍 {point.distanceKm < 1
                      ? `${Math.round(point.distanceKm * 1000)}m`
                      : `${point.distanceKm.toFixed(1)}km`}
                  </span>
                )}
              </div>

              {point.openingHours && (
                <div className="info-row">
                  <span>🕐</span>
                  <small>{point.openingHours}</small>
                </div>
              )}

              <div className="actions">
                <button
                  type="button"
                  className="btn primary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    selectPoint(slug, point.id);
                    navigate("/resumo");
                  }}
                >
                  Selecionar
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() =>
                    openInGoogleMaps({
                      latitude: Number(point.latitude),
                      longitude: Number(point.longitude),
                      label: point.name,
                    })
                  }
                >
                  🗺️ Maps
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Link className="btn ghost" to="/categorias" style={{ alignSelf: "flex-start" }}>
        ← Voltar para categorias
      </Link>

    </section>
  );
}
