"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type { CircleMarker, Map as LeafletMap } from "leaflet";
import { DEFAULT_CENTER, round6, type Coords } from "@/lib/geo";

type Props = { value: Coords | null; onChange: (coords: Coords) => void };

// خريطة اختيار موقع العقار: ضغطة على الخريطة بتحط الدبوس. الخرائط من OpenStreetMap (مجانية وبدون مفتاح).
export default function LocationPicker({ value, onChange }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<CircleMarker | null>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);
  const onChangeRef = useRef(onChange);
  const initialRef = useRef(value);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  // إنشاء الخريطة مرة وحدة
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !container.current) return;
      leafletRef.current = L;

      const start = initialRef.current ?? DEFAULT_CENTER;
      const map = L.map(container.current, { scrollWheelZoom: false }).setView([start.lat, start.lng], initialRef.current ? 16 : 12);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }).addTo(map);
      map.on("click", (e) => onChangeRef.current({ lat: round6(e.latlng.lat), lng: round6(e.latlng.lng) }));
      mapRef.current = map;
      setReady(true);
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
      leafletRef.current = null;
    };
  }, []);

  // تحريك الدبوس كلما تغيّرت القيمة (ضغطة، أو إحداثيات ملصوقة، أو إزالة)
  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!ready || !map || !L) return;

    if (!value) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    const point = L.latLng(value.lat, value.lng);
    if (markerRef.current) markerRef.current.setLatLng(point);
    else {
      markerRef.current = L.circleMarker(point, {
        radius: 10,
        color: "#0c0c0c",
        weight: 3,
        fillColor: "#c9a24b",
        fillOpacity: 1,
      }).addTo(map);
    }
    // لو النقطة طلعت برا الشاشة (إحداثيات ملصوقة) بنروح لها
    if (!map.getBounds().contains(point)) map.setView(point, Math.max(map.getZoom(), 15));
  }, [value, ready]);

  return (
    <div
      ref={container}
      role="application"
      aria-label="خريطة لتحديد موقع العقار"
      className="relative z-0 h-72 w-full overflow-hidden rounded-xl border border-line"
    />
  );
}
