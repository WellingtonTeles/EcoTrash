import { useEffect, useMemo, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { GoogleMap } from "@capacitor/google-maps";

const MAP_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export default function NativeMapPreview({ point, userLocation }) {
  const platform = Capacitor.getPlatform();
  const isWeb = platform === "web";
  const mapElementRef = useRef(null);
  const mapRef = useRef(null);
  const [mapError, setMapError] = useState(null);
  const markerEntries = useMemo(() => {
    if (!point) return [];
    const entries = [
      {
        coordinate: {
          lat: Number(point.latitude),
          lng: Number(point.longitude),
        },
        title: point.name,
      },
    ];
    if (userLocation) {
      entries.push({
        coordinate: {
          lat: Number(userLocation.latitude),
          lng: Number(userLocation.longitude),
        },
        title: "Minha localizacao",
      });
    }
    return entries;
  }, [point, userLocation]);

  useEffect(() => {
    let cancelled = false;

    async function setupMap() {
      if (!point || isWeb || !mapElementRef.current) return;
      if (!MAP_API_KEY) {
        setMapError("Defina VITE_GOOGLE_MAPS_API_KEY para habilitar o preview do mapa.");
        return;
      }

      try {
        const map = await GoogleMap.create({
          id: `point-map-${point.id}`,
          element: mapElementRef.current,
          apiKey: MAP_API_KEY,
          config: {
            center: {
              lat: Number(point.latitude),
              lng: Number(point.longitude),
            },
            zoom: 14,
          },
        });
        if (cancelled) {
          await map.destroy().catch(() => null);
          return;
        }
        mapRef.current = map;
        await map.addMarkers(markerEntries);
        setMapError(null);
      } catch (error) {
        setMapError("Nao foi possivel inicializar o mapa nativo.");
        console.error(error);
      }
    }

    setupMap();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.destroy().catch(() => null);
        mapRef.current = null;
      }
    };
  }, [isWeb, point, markerEntries]);

  if (!point) return null;

  const embedSrc = `https://www.google.com/maps?q=${Number(point.latitude)},${Number(
    point.longitude
  )}&z=14&output=embed`;

  return (
    <section className="card map-preview-card">
      <strong>Preview do mapa</strong>
      {isWeb ? (
        <iframe
          className="native-map-host"
          src={embedSrc}
          title={`Mapa de ${point.name}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div ref={mapElementRef} className="native-map-host" />
      )}
      {mapError ? <small>{mapError}</small> : null}
    </section>
  );
}
