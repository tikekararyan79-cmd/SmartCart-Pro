import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.smartcartpro.app",
  appName: "SmartCart Pro",
  webDir: "../frontend/dist",
  server: {
    androidScheme: "https",
  },
};

export default config;
