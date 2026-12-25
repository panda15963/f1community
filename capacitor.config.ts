import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl =
  process.env.CAPACITOR_SERVER_URL?.trim() ||
  "https://f1community-minseok-chois-projects.vercel.app";

const config: CapacitorConfig = {
  appId: "com.f1community.app",
  appName: "F1 Community",
  webDir: "capacitor-web",
  ...(serverUrl
    ? {
        server: {
          url: serverUrl,
          cleartext: serverUrl.startsWith("http://"),
          allowNavigation: [
            "*.tosspayments.com",
            "*.paddle.com",
            "pay.toss.im",
            "*.toss.im",
            "*.kakaopay.com",
            "*.nicepay.co.kr",
            "*.inicis.com",
            "*.kcp.co.kr",
            "*.nhnkcp.co.kr",
            "*.payco.com",
            "*.samsungcard.co.kr",
            "*.shinhancard.com",
            "*.kbcard.com",
            "*.hyundaicard.com",
            "*.lottecard.co.kr",
            "*.hanacard.co.kr",
            "*.wooricard.com",
            "*.bccard.com",
            "*.nhcard.co.kr",
            "*.vguard.co.kr",
          ],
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
    LocalNotifications: {
      iconColor: "#E10600",
    },
  },
};

export default config;
