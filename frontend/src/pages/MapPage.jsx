import { useEffect, useMemo, useState } from "react";
import { getCurrentUserLocation } from "../lib/native/location";
import { useAppStore } from "../store/app-store";
import { openInGoogleMaps, openRouteInGoogleMaps } from "../lib/native/maps";
import { fetchPublicPoints } from "../lib/api";
import ErrorState from "../components/ErrorState";
import AdSlot from "../components/AdSlot";

const EMBED_DEFAULT = "https://www.google.com/maps?q=-23.55,-46.63&z=13&output=embed";
const DEBUG_MAP = import.meta.env.DEV;

function hasRoutePoint(point) {
  if (!point) return false;
  if (point.latitude != null && point.longitude != null) return true;
  return Boolean(point.label && point.label.trim());
}

export default function MapPage() {
  const categories = useAppStore((state) => state.categories);
  const [activeFilter, setActiveFilter] = useState(null);
  const [originMode, setOriginMode] = useState("gps");
  const [geoStatus, setGeoStatus] = useState("idle");
  const [geoMessage, setGeoMessage] = useState("Clique para usar sua localização atual.");
  const [origin, setOrigin] = useState({ latitude: null, longitude: null, label: "" });
  const [manualAddress, setManualAddress] = useState("");
  const [manualAddressTouched, setManualAddressTouched] = useState(false);
  const [mapSelection, setMapSelection] = useState({ latitude: "", longitude: "" });
  const [destinationMode, setDestinationMode] = useState("manual");
  const [destination, setDestination] = useState({ latitude: null, longitude: null, label: "" });
  const [destinationAddress, setDestinationAddress] = useState("");
  const [destinationTouched, setDestinationTouched] = useState(false);
  const [destinationMapSelection, setDestinationMapSelection] = useState({
    latitude: "",
    longitude: "",
  });
  const [mapPoints, setMapPoints] = useState([]);
  const [mapPointsLoading, setMapPointsLoading] = useState(false);
  const [mapPointsError, setMapPointsError] = useState(null);
  const [mapPointsReloadKey, setMapPointsReloadKey] = useState(0);

  const isManualAddressValid =
    manualAddress.trim().length >= 8 &&
    /\d/.test(manualAddress) &&
    /[a-zA-ZÀ-ÿ]/.test(manualAddress);

  const isMapSelectionValid =
    mapSelection.latitude !== "" &&
    mapSelection.longitude !== "" &&
    Number(mapSelection.latitude) >= -90 &&
    Number(mapSelection.latitude) <= 90 &&
    Number(mapSelection.longitude) >= -180 &&
    Number(mapSelection.longitude) <= 180;

  const locating = geoStatus === "loading";
  const isDestinationValid =
    destinationAddress.trim().length >= 8 &&
    /\d/.test(destinationAddress) &&
    /[a-zA-ZÀ-ÿ]/.test(destinationAddress);
  const isDestinationMapValid =
    destinationMapSelection.latitude !== "" &&
    destinationMapSelection.longitude !== "" &&
    Number(destinationMapSelection.latitude) >= -90 &&
    Number(destinationMapSelection.latitude) <= 90 &&
    Number(destinationMapSelection.longitude) >= -180 &&
    Number(destinationMapSelection.longitude) <= 180;

  const effectiveOrigin = useMemo(() => {
    if (originMode === "manual" && isManualAddressValid) {
      return { latitude: null, longitude: null, label: manualAddress.trim() };
    }
    if (originMode === "map" && isMapSelectionValid) {
      return {
        latitude: Number(mapSelection.latitude),
        longitude: Number(mapSelection.longitude),
        label: "Origem selecionada no mapa",
      };
    }
    return origin;
  }, [origin, originMode, isManualAddressValid, manualAddress, isMapSelectionValid, mapSelection]);

  const effectiveDestination = useMemo(() => {
    if (destinationMode === "manual" && isDestinationValid) {
      return { latitude: null, longitude: null, label: destinationAddress.trim() };
    }
    if (destinationMode === "map" && isDestinationMapValid) {
      return {
        latitude: Number(destinationMapSelection.latitude),
        longitude: Number(destinationMapSelection.longitude),
        label: "Destino selecionado no mapa",
      };
    }
    return destination;
  }, [
    destination,
    destinationMode,
    isDestinationValid,
    destinationAddress,
    isDestinationMapValid,
    destinationMapSelection,
  ]);

  const canStartRoute = hasRoutePoint(effectiveOrigin) && hasRoutePoint(effectiveDestination);

  async function handleUseGpsOrigin() {
    setGeoStatus("loading");
    setGeoMessage("Obtendo GPS do dispositivo...");
    try {
      const loc = await getCurrentUserLocation();
      setOrigin({
        latitude: loc.latitude,
        longitude: loc.longitude,
        label: "Origem atual (GPS)",
      });
      setGeoStatus("success");
      setGeoMessage(
        `Localização ativa com precisão aproximada de ${Math.round(loc.accuracy || 0)}m.`
      );
    } catch (err) {
      setGeoStatus("error");
      setGeoMessage(err.message);
    }
  }

  function handleApplyManualAddress() {
    setManualAddressTouched(true);
    if (!isManualAddressValid) return;
    setOrigin({
      latitude: null,
      longitude: null,
      label: manualAddress.trim(),
    });
    setGeoStatus("success");
    setGeoMessage("Origem definida por endereço manual.");
  }

  function handleApplyMapSelection() {
    if (!isMapSelectionValid) return;
    setOrigin({
      latitude: Number(mapSelection.latitude),
      longitude: Number(mapSelection.longitude),
      label: "Origem selecionada no mapa",
    });
    setGeoStatus("success");
    setGeoMessage("Origem definida por coordenadas no mapa.");
  }

  async function handleUseGpsDestination() {
    setGeoStatus("loading");
    setGeoMessage("Obtendo destino por GPS...");
    try {
      const loc = await getCurrentUserLocation();
      setDestination({
        latitude: loc.latitude,
        longitude: loc.longitude,
        label: "Destino atual (GPS)",
      });
      setGeoStatus("success");
      setGeoMessage("Destino atualizado por GPS.");
    } catch (err) {
      setGeoStatus("error");
      setGeoMessage(err.message);
    }
  }

  function handleApplyManualDestination() {
    setDestinationTouched(true);
    if (!isDestinationValid) return;
    setDestination({
      latitude: null,
      longitude: null,
      label: destinationAddress.trim(),
    });
    setGeoStatus("success");
    setGeoMessage("Destino manual atualizado.");
  }

  function handleApplyMapDestination() {
    if (!isDestinationMapValid) return;
    setDestination({
      latitude: Number(destinationMapSelection.latitude),
      longitude: Number(destinationMapSelection.longitude),
      label: "Destino selecionado no mapa",
    });
    setGeoStatus("success");
    setGeoMessage("Destino atualizado por coordenadas.");
  }

  const mapCenter = useMemo(() => {
    if (origin.latitude != null && origin.longitude != null) {
      return { lat: origin.latitude, lng: origin.longitude, zoom: 14 };
    }
    return { lat: -23.55, lng: -46.63, zoom: 13 };
  }, [origin]);

  const embedSrc =
    origin.latitude != null && origin.longitude != null
      ? `https://www.google.com/maps?q=${mapCenter.lat},${mapCenter.lng}&z=${mapCenter.zoom}&output=embed`
      : EMBED_DEFAULT;

  useEffect(() => {
    if (!DEBUG_MAP) return;
    console.debug("[MapRouteDebug] state", {
      originMode,
      destinationMode,
      origin,
      destination,
      effectiveOrigin,
      effectiveDestination,
      canStartRoute,
      geoStatus,
    });
  }, [
    canStartRoute,
    destination,
    destinationMode,
    effectiveDestination,
    effectiveOrigin,
    geoStatus,
    origin,
    originMode,
  ]);

  useEffect(() => {
    let cancelled = false;
    async function loadPoints() {
      setMapPointsLoading(true);
      setMapPointsError(null);
      try {
        const payload = await fetchPublicPoints({ category: activeFilter || undefined, limit: 40 });
        if (cancelled) return;
        setMapPoints(payload.data || []);
      } catch (error) {
        if (cancelled) return;
        setMapPoints([]);
        setMapPointsError(error.message);
      } finally {
        if (!cancelled) setMapPointsLoading(false);
      }
    }
    loadPoints();
    return () => {
      cancelled = true;
    };
  }, [activeFilter, mapPointsReloadKey]);

  return (
    <section className="page animate-fade-in">
      <h2>Mapa de pontos de descarte</h2>
      <p style={{ color: "var(--eco-text-muted)" }}>
        Defina sua origem para calcular deslocamento: GPS, endereço manual ou seleção no mapa.
      </p>

      <div className="map-filter-bar">
        <button
          type="button"
          onClick={() => setActiveFilter(null)}
          className={`map-filter-chip ${!activeFilter ? "active" : ""}`}
        >
          🗺️ Todos
        </button>
        {categories.map((cat) => {
          const active = activeFilter === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setActiveFilter(active ? null : cat.slug)}
              className={`map-filter-chip ${active ? "active" : ""}`}
              style={
                active
                  ? {
                      borderColor: cat.colorHex,
                      color: cat.colorHex,
                      background: `${cat.colorHex}15`,
                    }
                  : undefined
              }
            >
              {cat.iconEmoji} {cat.name}
            </button>
          );
        })}
      </div>

      <section className="card">
        <h3 style={{ marginBottom: 10 }}>Origem da rota</h3>
        <div className="origin-mode-tabs">
          <button
            type="button"
            className={`origin-mode-btn ${originMode === "gps" ? "active" : ""}`}
            onClick={() => setOriginMode("gps")}
          >
            📍 GPS
          </button>
          <button
            type="button"
            className={`origin-mode-btn ${originMode === "manual" ? "active" : ""}`}
            onClick={() => setOriginMode("manual")}
          >
            🏠 Endereço
          </button>
          <button
            type="button"
            className={`origin-mode-btn ${originMode === "map" ? "active" : ""}`}
            onClick={() => setOriginMode("map")}
          >
            🗺️ No mapa
          </button>
        </div>

        {originMode === "gps" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button type="button" className="btn primary" onClick={handleUseGpsOrigin} disabled={locating}>
              {locating ? "Obtendo localização..." : "Usar localização atual"}
            </button>
          </div>
        ) : null}

        {originMode === "manual" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <label className="form-label" htmlFor="manual-origin">
              Endereço completo
            </label>
            <input
              id="manual-origin"
              className={`form-input ${
                manualAddressTouched && !isManualAddressValid ? "input-invalid" : ""
              }`}
              placeholder="Rua, número, bairro, cidade"
              value={manualAddress}
              onChange={(e) => setManualAddress(e.target.value)}
              onBlur={() => setManualAddressTouched(true)}
            />
            {manualAddressTouched && !isManualAddressValid ? (
              <small className="field-error">
                Informe um endereço válido com rua e número para continuar.
              </small>
            ) : null}
            <button type="button" className="btn primary" onClick={handleApplyManualAddress}>
              Definir origem manual
            </button>
          </div>
        ) : null}

        {originMode === "map" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <p style={{ fontSize: "var(--eco-text-sm)", color: "var(--eco-text-muted)" }}>
              Selecione no mapa informando latitude e longitude do ponto desejado.
            </p>
            <div className="map-origin-grid">
              <input
                className="form-input"
                type="number"
                step="0.000001"
                placeholder="Latitude"
                value={mapSelection.latitude}
                onChange={(e) =>
                  setMapSelection((prev) => ({ ...prev, latitude: e.target.value }))
                }
              />
              <input
                className="form-input"
                type="number"
                step="0.000001"
                placeholder="Longitude"
                value={mapSelection.longitude}
                onChange={(e) =>
                  setMapSelection((prev) => ({ ...prev, longitude: e.target.value }))
                }
              />
            </div>
            <button
              type="button"
              className="btn primary"
              onClick={handleApplyMapSelection}
              disabled={!isMapSelectionValid}
            >
              Confirmar origem no mapa
            </button>
          </div>
        ) : null}

        <div className={`geo-status status-${geoStatus}`}>
          <strong>Status:</strong> {geoMessage}
        </div>
      </section>

      <section className="card map-container-card">
        <iframe
          src={embedSrc}
          title="Mapa de pontos de coleta"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="map-frame"
        />
      </section>

      <section className="card">
        <h3 style={{ marginBottom: 10 }}>Pontos disponíveis</h3>
        {mapPointsLoading ? <p>Carregando pontos...</p> : null}
        {mapPointsError ? (
          <ErrorState
            title="Falha ao carregar pontos"
            message={mapPointsError}
            onRetry={() => setMapPointsReloadKey((prev) => prev + 1)}
          />
        ) : null}
        {!mapPointsLoading && !mapPointsError && mapPoints.length === 0 ? (
          <p style={{ color: "var(--eco-text-muted)" }}>Nenhum ponto encontrado para este filtro.</p>
        ) : null}
        <div style={{ display: "grid", gap: 10 }}>
          {mapPoints.slice(0, 12).map((point) => (
            <article key={point.id} className="card" style={{ padding: 12 }}>
              <strong>{point.name}</strong>
              <p style={{ fontSize: "var(--eco-text-sm)" }}>{point.address}</p>
              <div className="actions">
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => {
                    setDestination({
                      latitude: Number(point.latitude),
                      longitude: Number(point.longitude),
                      label: point.name,
                    });
                    setDestinationMode("map");
                    setGeoStatus("success");
                    setGeoMessage(`Destino atualizado para ${point.name}.`);
                  }}
                >
                  Usar como destino
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {origin.label ? (
        <section className="card">
          <p style={{ fontSize: "var(--eco-text-sm)" }}>
            <strong>Origem atual:</strong> {origin.label}
          </p>
        </section>
      ) : null}

      {origin.latitude != null && origin.longitude != null ? (
        <div className="actions">
          <button
            type="button"
            className="btn primary"
            onClick={() =>
              openInGoogleMaps({
                latitude: origin.latitude,
                longitude: origin.longitude,
                label: origin.label || "Origem",
              })
            }
          >
            Abrir origem no Maps
          </button>
        </div>
      ) : null}

      <section className="card">
        <h3 style={{ marginBottom: 10 }}>Destino da rota</h3>
        <div className="origin-mode-tabs">
          <button
            type="button"
            className={`origin-mode-btn ${destinationMode === "gps" ? "active" : ""}`}
            onClick={() => setDestinationMode("gps")}
          >
            📍 GPS
          </button>
          <button
            type="button"
            className={`origin-mode-btn ${destinationMode === "manual" ? "active" : ""}`}
            onClick={() => setDestinationMode("manual")}
          >
            🏠 Endereço
          </button>
          <button
            type="button"
            className={`origin-mode-btn ${destinationMode === "map" ? "active" : ""}`}
            onClick={() => setDestinationMode("map")}
          >
            🗺️ No mapa
          </button>
        </div>

        {destinationMode === "gps" ? (
          <button type="button" className="btn ghost" onClick={handleUseGpsDestination}>
            Usar minha localização atual como destino
          </button>
        ) : null}

        {destinationMode === "manual" ? (
          <>
            <label className="form-label" htmlFor="destination-address">
              Endereço de destino
            </label>
            <input
              id="destination-address"
              className={`form-input ${destinationTouched && !isDestinationValid ? "input-invalid" : ""}`}
              placeholder="Rua, número, bairro, cidade"
              value={destinationAddress}
              onChange={(e) => setDestinationAddress(e.target.value)}
              onBlur={() => setDestinationTouched(true)}
            />
            {destinationTouched && !isDestinationValid ? (
              <small className="field-error">
                Informe um destino válido com rua e número para atualizar o destino.
              </small>
            ) : null}
            <button type="button" className="btn ghost" onClick={handleApplyManualDestination}>
              Atualizar destino manual
            </button>
          </>
        ) : null}

        {destinationMode === "map" ? (
          <>
            <div className="map-origin-grid">
              <input
                className="form-input"
                type="number"
                step="0.000001"
                placeholder="Latitude destino"
                value={destinationMapSelection.latitude}
                onChange={(e) =>
                  setDestinationMapSelection((prev) => ({ ...prev, latitude: e.target.value }))
                }
              />
              <input
                className="form-input"
                type="number"
                step="0.000001"
                placeholder="Longitude destino"
                value={destinationMapSelection.longitude}
                onChange={(e) =>
                  setDestinationMapSelection((prev) => ({ ...prev, longitude: e.target.value }))
                }
              />
            </div>
            <button
              type="button"
              className="btn ghost"
              onClick={handleApplyMapDestination}
              disabled={!isDestinationMapValid}
            >
              Atualizar destino no mapa
            </button>
          </>
        ) : null}

        {destination.label ? (
          <p style={{ marginTop: 8, fontSize: "var(--eco-text-sm)" }}>
            <strong>Destino atual:</strong> {destination.label}
          </p>
        ) : null}
        {!canStartRoute ? (
          <small className="field-error" style={{ marginTop: 8 }}>
            Defina origem e destino válidos para habilitar a navegação.
          </small>
        ) : null}
        <div className="actions">
          <button
            type="button"
            className="btn primary"
            disabled={!canStartRoute}
            onClick={() => {
              if (!canStartRoute) return;
              if (DEBUG_MAP) {
                console.debug("[MapRouteDebug] openRouteInGoogleMaps", {
                  origin: effectiveOrigin,
                  destination: effectiveDestination,
                });
              }
              openRouteInGoogleMaps({
                origin: effectiveOrigin,
                destination: effectiveDestination,
              });
            }}
          >
            🚗 Iniciar rota
          </button>
        </div>
      </section>

      {geoStatus === "error" ? (
        <ErrorState title="Falha na geolocalização" message={geoMessage} onRetry={handleUseGpsOrigin} />
      ) : null}

      <AdSlot placement="map-bottom" />
    </section>
  );
}
