export interface GoogleMapsLatLngLiteral {
  lat: number;
  lng: number;
}

export interface GoogleMapsLatLngBoundsInstance {
  extend: (pos: GoogleMapsLatLngLiteral) => void;
}

export interface GoogleMapsPadding {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface GoogleMapsMapInstance {
  panTo: (pos: GoogleMapsLatLngLiteral) => void;
  setCenter?: (pos: GoogleMapsLatLngLiteral) => void;
  moveCamera?: (opts: {
    center?: GoogleMapsLatLngLiteral;
    zoom?: number;
    tilt?: number;
    heading?: number;
  }) => void;
  setZoom: (zoom: number) => void;
  setMapTypeId: (type: string) => void;
  setTilt?: (tilt: number) => void;
  fitBounds?: (
    bounds: GoogleMapsLatLngBoundsInstance,
    padding?: number | GoogleMapsPadding
  ) => void;
}

export interface GoogleMapsMarkerInstance {
  setMap: (map: unknown) => void;
  setPosition?: (pos: GoogleMapsLatLngLiteral) => void;
  setIcon?: (icon: unknown) => void;
  addListener?: (eventName: string, handler: () => void) => void;
}

export interface GoogleMapsPolylineInstance {
  setMap: (map: unknown) => void;
  set: (key: string, value: unknown) => void;
}

export interface GoogleMapsNamespace {
  Map: new (
    el: HTMLElement,
    opts: Record<string, unknown>
  ) => GoogleMapsMapInstance;
  Marker: new (opts: Record<string, unknown>) => GoogleMapsMarkerInstance;
  Polyline: new (opts: Record<string, unknown>) => GoogleMapsPolylineInstance;
  LatLngBounds: new () => GoogleMapsLatLngBoundsInstance;
  SymbolPath: { FORWARD_CLOSED_ARROW: number; CIRCLE: number };
  Size?: new (w: number, h: number) => unknown;
  Point?: new (x: number, y: number) => unknown;
}

declare global {
  interface Window {
    google?: { maps?: GoogleMapsNamespace };
    gm_authFailure?: () => void;
    __f1GmapsInit?: () => void;
  }
}

let sharedGoogleMapsPromise: Promise<GoogleMapsNamespace> | null = null;
const authFailureListeners = new Set<() => void>();
let googleMapsAuthFailed = false;
let authHookInstalled = false;

/**
 * Safely subscribes to Google Maps JS API auth failures across multiple simultaneous map instances
 * on the same page (e.g., 2027 Next Race Hero + Calendar Map on /races).
 */
export function subscribeGoogleMapsAuthFailure(
  listener: () => void
): () => void {
  if (typeof window === "undefined") return () => {};
  if (googleMapsAuthFailed) {
    queueMicrotask(listener);
  }
  authFailureListeners.add(listener);

  if (!authHookInstalled) {
    authHookInstalled = true;
    const prev = window.gm_authFailure;
    window.gm_authFailure = () => {
      googleMapsAuthFailed = true;
      authFailureListeners.forEach((cb) => cb());
      prev?.();
    };
  }

  return () => {
    authFailureListeners.delete(listener);
  };
}

export function getLoadedGoogleMaps(): GoogleMapsNamespace | null {
  if (typeof window === "undefined") return null;
  const gmaps = window.google?.maps;
  if (gmaps && typeof gmaps.Map === "function") return gmaps;
  return null;
}

/**
 * Shared singleton Google Maps JS API loader used by both InteractiveCircuitMap and SeasonRouteMap.
 * Prevents duplicate <script> injection and waits for the official callback before resolving.
 */
export function loadGoogleMapsJsApi(
  apiKey: string,
  locale = "en"
): Promise<GoogleMapsNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Browser required"));
  }
  const existing = getLoadedGoogleMaps();
  if (existing) return Promise.resolve(existing);
  if (sharedGoogleMapsPromise) return sharedGoogleMapsPromise;

  sharedGoogleMapsPromise = new Promise((resolve, reject) => {
    const finishIfReady = () => {
      const ready = getLoadedGoogleMaps();
      if (ready) {
        resolve(ready);
        return true;
      }
      return false;
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src*="maps.googleapis.com/maps/api/js"]'
    );
    if (existingScript) {
      let attempts = 0;
      const poll = window.setInterval(() => {
        attempts += 1;
        if (finishIfReady()) {
          window.clearInterval(poll);
        } else if (attempts >= 60) {
          window.clearInterval(poll);
          sharedGoogleMapsPromise = null;
          reject(new Error("Google Maps API timed out."));
        }
      }, 150);
      return;
    }

    window.__f1GmapsInit = () => {
      delete window.__f1GmapsInit;
      if (!finishIfReady()) {
        sharedGoogleMapsPromise = null;
        reject(new Error("Google Maps API failed to initialize."));
      }
    };

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&language=${encodeURIComponent(locale)}&v=weekly&callback=__f1GmapsInit`;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      delete window.__f1GmapsInit;
      sharedGoogleMapsPromise = null;
      reject(new Error("Failed to load Google Maps API."));
    };
    document.head.appendChild(script);
  });

  return sharedGoogleMapsPromise;
}
