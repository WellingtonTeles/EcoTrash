import { Geolocation } from "@capacitor/geolocation";

function normalizeLocationError(error) {
  const message = String(error?.message || "");
  if (message.toLowerCase().includes("denied")) {
    return "Permissao de localizacao negada. Habilite o acesso nas configuracoes.";
  }
  return "Nao foi possivel obter sua localizacao no momento.";
}

export async function getCurrentUserLocation() {
  try {
    await Geolocation.requestPermissions();
    const position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    });

    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
    };
  } catch (error) {
    const wrappedError = new Error(normalizeLocationError(error));
    wrappedError.cause = error;
    throw wrappedError;
  }
}
