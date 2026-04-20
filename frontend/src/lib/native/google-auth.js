import { Capacitor } from "@capacitor/core";
import { GoogleAuth } from "@codetrix-studio/capacitor-google-auth";

let initialized = false;

function isNativePlatform() {
  const platform = Capacitor.getPlatform();
  return platform === "android" || platform === "ios";
}

export async function initializeGoogleAuthNative() {
  if (!isNativePlatform()) return false;
  if (initialized) return true;

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const iosClientId = import.meta.env.VITE_GOOGLE_IOS_CLIENT_ID || undefined;
  const serverClientId = import.meta.env.VITE_GOOGLE_SERVER_CLIENT_ID || undefined;
  if (!clientId) {
    throw new Error("VITE_GOOGLE_CLIENT_ID não configurado.");
  }

  GoogleAuth.initialize({
    clientId,
    iosClientId,
    serverClientId,
    scopes: ["profile", "email"],
    grantOfflineAccess: true,
  });
  initialized = true;
  return true;
}

export async function signInWithGoogleNative() {
  if (!isNativePlatform()) {
    throw new Error("Login nativo Google disponível apenas em Android/iOS.");
  }

  await initializeGoogleAuthNative();
  const user = await GoogleAuth.signIn();
  const credential = user?.authentication?.idToken;

  if (!credential) {
    throw new Error("Não foi possível obter idToken do login nativo Google.");
  }

  return {
    credential,
    googleAccessToken: user?.authentication?.accessToken || null,
    googleRefreshToken: null,
    googleTokenExpiresAt: null,
  };
}
