"use client";

import { useEffect, useRef, useState } from "react";
import { env } from "@/config/env";
import type { Circuit } from "../types/circuit";

type MappedCircuit = Circuit & { latitude: number; longitude: number };

interface InteractiveCircuitMapProps {
  circuits: MappedCircuit[];
  activeCircuit: MappedCircuit;
  mapType: "k" | "m";
  locale: string;
  onSelectCircuit: (circuitId: string) => void;
}

interface GoogleLatLngLiteral {
  lat: number;
  lng: number;
}

interface GoogleMapInstance {
  panTo: (pos: GoogleLatLngLiteral) => void;
  setZoom: (zoom: number) => void;
  setMapTypeId: (type: "hybrid" | "roadmap") => void;
}

interface GoogleMarkerInstance {
  setMap: (map: GoogleMapInstance | null) => void;
  setPosition: (pos: GoogleLatLngLiteral) => void;
  setTitle: (title: string) => void;
  addListener?: (event: string, handler: () => void) => void;
}

interface GoogleMapsNamespace {
  Map: new (
    el: HTMLElement,
    opts: {
      center: GoogleLatLngLiteral;
      zoom: number;
      mapTypeId: "hybrid" | "roadmap";
      gestureHandling: "greedy";
      scrollwheel: boolean;
      mapTypeControl: boolean;
      streetViewControl: boolean;
      fullscreenControl: boolean;
    }
  ) => GoogleMapInstance;
  Marker: new (opts: {
    position: GoogleLatLngLiteral;
    map: GoogleMapInstance;
    title?: string;
  }) => GoogleMarkerInstance;
}

declare global {
  interface Window {
    google?: { maps?: GoogleMapsNamespace };
  }
}

let googleMapsPromise: Promise<GoogleMapsNamespace> | null = null;

function loadGoogleMapsSdk(
  apiKey: string,
  locale: string
): Promise<GoogleMapsNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Browser required"));
  }
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&language=${encodeURIComponent(locale)}`;
    script.async = true;
    script.onload = () => {
      if (window.google?.maps) resolve(window.google.maps);
      else reject(new Error("Google Maps API failed to initialize."));
    };
    script.onerror = () => {
      googleMapsPromise = null;
      reject(new Error("Failed to load Google Maps API."));
    };
    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

export function InteractiveCircuitMap({
  circuits,
  activeCircuit,
  mapType,
  locale,
  onSelectCircuit,
}: InteractiveCircuitMapProps) {
  const apiKey = env.googleMapsApiKey;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const googleMapRef = useRef<GoogleMapInstance | null>(null);
  const markersRef = useRef<GoogleMarkerInstance[]>([]);
  const onSelectRef = useRef(onSelectCircuit);

  const [engine, setEngine] = useState<"loading" | "google" | "embed">(
    apiKey ? "loading" : "embed"
  );

  useEffect(() => {
    onSelectRef.current = onSelectCircuit;
  }, [onSelectCircuit]);

  // Load official Google Maps JS API with gestureHandling: "greedy" when API key is configured
  useEffect(() => {
    if (!apiKey) return;
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    async function initGoogleMap() {
      if (!container) return;
      try {
        const gmaps = await loadGoogleMapsSdk(apiKey, locale);
        if (cancelled) return;

        const map = new gmaps.Map(container, {
          center: {
            lat: activeCircuit.latitude,
            lng: activeCircuit.longitude,
          },
          zoom: 15,
          mapTypeId: mapType === "k" ? "hybrid" : "roadmap",
          gestureHandling: "greedy",
          scrollwheel: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });

        const createdMarkers: GoogleMarkerInstance[] = circuits.map(
          (circuit) => {
            const marker = new gmaps.Marker({
              position: { lat: circuit.latitude, lng: circuit.longitude },
              map,
              title: `${circuit.name} (${circuit.city})`,
            });
            marker.addListener?.("click", () =>
              onSelectRef.current(circuit.id)
            );
            return marker;
          }
        );

        googleMapRef.current = map;
        markersRef.current = createdMarkers;
        setEngine("google");
      } catch {
        if (!cancelled) setEngine("embed");
      }
    }

    void initGoogleMap();

    return () => {
      cancelled = true;
      markersRef.current.forEach((m) => m.setMap(null));
      markersRef.current = [];
      googleMapRef.current = null;
    };
    // Initialize once per API key / locale
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, locale]);

  useEffect(() => {
    if (engine === "google" && googleMapRef.current) {
      googleMapRef.current.setMapTypeId(mapType === "k" ? "hybrid" : "roadmap");
    }
  }, [engine, mapType]);

  useEffect(() => {
    if (engine === "google" && googleMapRef.current) {
      googleMapRef.current.panTo({
        lat: activeCircuit.latitude,
        lng: activeCircuit.longitude,
      });
      googleMapRef.current.setZoom(15);
    }
  }, [engine, activeCircuit]);

  if (!apiKey || engine === "embed") {
    const googleEmbedUrl = `https://maps.google.com/maps?q=${activeCircuit.latitude},${activeCircuit.longitude}&hl=${locale}&z=15&t=${mapType}&output=embed`;
    return (
      <iframe
        key={`${activeCircuit.id}-${mapType}-${locale}`}
        src={googleEmbedUrl}
        title={`${activeCircuit.name} — Google Maps`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="h-full min-h-[360px] w-full border-0 sm:min-h-[440px]"
      />
    );
  }

  return (
    <div className="relative isolate z-0 h-full min-h-[360px] w-full sm:min-h-[440px]">
      <div
        ref={containerRef}
        className="h-full min-h-[360px] w-full sm:min-h-[440px]"
      />
      {engine === "loading" ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-f1-carbon-deep/80 font-mono text-xs text-zinc-300">
          {locale === "ko" ? "구글 지도 불러오는 중..." : "Loading Google Maps..."}
        </div>
      ) : null}
    </div>
  );
}
