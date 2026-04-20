import { Capacitor } from "@capacitor/core";

export function buildGoogleMapsDirectionsUrl({ latitude, longitude, label }) {
  const query = label
    ? encodeURIComponent(`${label} (${latitude},${longitude})`)
    : `${latitude},${longitude}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${query}&travelmode=driving`;
}

function formatRoutePoint(point) {
  if (!point) return "";
  if (point.latitude != null && point.longitude != null) {
    return `${point.latitude},${point.longitude}`;
  }
  if (point.label) return point.label;
  return "";
}

export function buildRouteDirectionsUrl({ origin, destination }) {
  const originText = encodeURIComponent(formatRoutePoint(origin));
  const destinationText = encodeURIComponent(formatRoutePoint(destination));
  return `https://www.google.com/maps/dir/?api=1&origin=${originText}&destination=${destinationText}&travelmode=driving`;
}

export function openInGoogleMaps(payload) {
  const url = buildGoogleMapsDirectionsUrl(payload);
  if (Capacitor.getPlatform() === "web") {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  window.location.href = url;
}

export function openRouteInGoogleMaps({ origin, destination }) {
  const url = buildRouteDirectionsUrl({ origin, destination });
  if (Capacitor.getPlatform() === "web") {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  window.location.href = url;
}
