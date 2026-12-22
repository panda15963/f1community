import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl =
  process.env.CAPACITOR_SERVER_URL?.trim() ||
  "https://f1community-nine.vercel.app";

const config: CapacitorConfig = {
  appId: "com.f1community.app",
  appName: "F1 Community",
  webDir: "capacitor-web",
  ...(serverUrl
    ? {
        server: {
          url: serverUrl,
          cleartext: serverUrl.startsWith("http://"),
        },
      }
    : {
        server: {
          androidScheme: "https",
        },
      }),
  ios: {
    contentInset: "automatic",
    backgroundColor: "#101016",
  },
  android: {
    backgroundColor: "#101016",
    allowMixedContent: false,
  },
  plugins: {
    SystemBars: {
      insetsHandling: "css",
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#15151E",
      overlaysWebView: false,
    },
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 600,
      backgroundColor: "#15151E",
      showSpinner: false,
    },
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
};

export default config;
