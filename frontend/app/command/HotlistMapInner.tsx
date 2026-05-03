'use client';
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { api } from "@/lib/api";
import type { FlockScan } from "@/lib/types";

const CONCORD: [number, number] = [37.9779, -122.0311];
const HIT_COLOR: Record<string, string> = {
  warrant: "#e6007e",
  stolen: "#c1185a",
  suspended_license: "#d97706",
};

export default function HotlistMapInner() {
  const [scans, setScans] = useState<FlockScan[]>([]);
  useEffect(() => {
    Promise.all([
      api.flockScans({ hit_type: 'warrant', days: 7, limit: 100 }),
      api.flockScans({ hit_type: 'stolen', days: 7, limit: 100 }),
    ]).then(([w, s]) => setScans([...w.scans, ...s.scans])).catch(() => {});
  }, []);

  return (
    <div className="panel" style={{padding:0, overflow:'hidden'}}>
      <h3 style={{padding:'14px 18px', margin:0, borderBottom:'1px solid var(--line)'}}>Hotlist · 7-day</h3>
      <div style={{height:280}}>
        <MapContainer center={CONCORD} zoom={13} style={{height:'100%', width:'100%'}} scrollWheelZoom>
          <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {scans.map((s) => (
            <CircleMarker key={s.id} center={[s.lat, s.lng]} radius={6}
              pathOptions={{color: HIT_COLOR[s.hit_type] || '#4cb4e7', fillColor: HIT_COLOR[s.hit_type] || '#4cb4e7', fillOpacity:0.7}}>
              <Tooltip>{s.camera || 'FLOCK'} · {s.hit_type}</Tooltip>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
