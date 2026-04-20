import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.ecotrash.app",
  appName: "EcoTrash",
  webDir: "dist",
  server: {
    androidScheme: "https",
  },
  plugins: {
    Geolocation: {
      permissions: ["location"],
    },
    GoogleMaps: {
      iosMapId: "ECOTRASH_MAP",
      androidMapId: "ECOTRASH_MAP",
    },
  },
};

export default config;
