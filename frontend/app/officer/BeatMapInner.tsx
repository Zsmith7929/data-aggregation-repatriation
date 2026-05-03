'use client';
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { api } from "@/lib/api";
import { useEntityModal } from "@/components/EntityDetailModal";
import type { FlockScan } from "@/lib/types";

const CONCORD: [number, number] = [37.9779, -122.0311];

const HIT_COLOR: Record<string, string> = {
  warrant: "#c1185a",
  stolen: "#e6007e",
  suspended_license: "#d97706",
  none: "#4cb4e7",
};

type Layer = "flock" | "arrests" | "cites" | "units";

const LAYERS: { key: Layer; label: string }[] = [
  { key: "flock", label: "FLOCK" },
  { key: "arrests", label: "Arrests" },
  { key: "cites", label: "Citations" },
  { key: "units", label: "Other units" },
];

export default function BeatMapInner() {
  const [scans, setScans] = useState<FlockScan[]>([]);
  const [layers, setLayers] = useState<Record<Layer, boolean>>({
    flock: true, arrests: true, cites: true, units: false,
  });
  const modal = useEntityModal();

  useEffect(() => {
    api
      .flockScans({ days: 7, limit: 200 })
      .then((r) => setScans(r.scans))
      .catch(() => {});
  }, []);

  const pinCount = (layers.flock ? scans.length : 0);

  return (
    <div className="card">
      <div className="card-head">
        <h3>Beat map · live</h3>
        <span className="badge" style={{marginLeft:'auto'}}>{pinCount} pins</span>
      </div>
      <div className="map">
        <MapContainer
          center={CONCORD}
          zoom={13}
          style={{height:'100%', width:'100%'}}
          scrollWheelZoom
          attributionControl={false}
        >
          <TileLayer url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png" />
          <TileLayer url="https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png" opacity={0.7} />
          {layers.flock && scans.map((s) => {
            const color = HIT_COLOR[s.hit_type] || HIT_COLOR.none;
            const r = s.hit_type === "none" ? 4 : 7;
            const op = s.hit_type === "none" ? 0.4 : 0.75;
            return (
              <CircleMarker
                key={s.id}
                center={[s.lat, s.lng]}
                radius={r}
                pathOptions={{ color, fillColor: color, fillOpacity: op, weight: s.hit_type === "none" ? 1 : 2 }}
                eventHandlers={{ click: () => modal.showFlockScan(s) }}
              >
                <Tooltip direction="top">
                  {s.camera || "FLOCK"} · {s.hit_type === "none" ? "read" : `⚠ ${s.hit_type.replace(/_/g, " ")}`}
                </Tooltip>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
      <div className="map-legend">
        <span><span className="dot dot-warrant"></span> Warrant hit</span>
        <span><span className="dot dot-stolen"></span> Stolen</span>
        <span><span className="dot dot-info"></span> Read</span>
        <span><span className="dot" style={{background:'var(--vc-fuchsia)'}}></span> Recent arrest</span>
        <span><span className="dot" style={{background:'var(--vc-green)'}}></span> Citation</span>
      </div>
      <div className="map-controls">
        {LAYERS.map((l) => (
          <button
            key={l.key}
            type="button"
            className={`pill-btn${layers[l.key] ? " on" : ""}`}
            onClick={() => setLayers((s) => ({ ...s, [l.key]: !s[l.key] }))}
          >
            {l.label}
          </button>
        ))}
      </div>
    </div>
  );
}
