'use client';
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { RequireAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { useEntityModal } from "@/components/EntityDetailModal";
import { fmtDate } from "@/lib/format";
import type { Vehicle360Response } from "@/lib/types";
import './vehicle.css';

export default function VehiclePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <RequireAuth><VehicleView vehicleId={parseInt(id, 10)} /></RequireAuth>;
}

function VehicleView({ vehicleId }: { vehicleId: number }) {
  const [data, setData] = useState<Vehicle360Response | null>(null);
  const modal = useEntityModal();
  useEffect(() => { api.vehicle360(vehicleId).then(setData).catch(() => setData(null)); }, [vehicleId]);

  if (!data) return <div style={{padding:32, color:'var(--ink-3)'}}>Loading vehicle…</div>;
  const { vehicle, citations, flock_scans, persons, arrests, stolen_flag } = data;

  return (
    <div className="vehicle-shell">
      <div className="breadcrumb"><Link href="/officer">← Officer</Link><span style={{margin:'0 8px', color:'var(--ink-mute)'}}>/</span><span>Vehicle</span></div>

      {stolen_flag && <div className="alert-banner"><strong>🚨 STOLEN VEHICLE</strong> — confirmed via FLOCK</div>}

      <header className="vehicle-hero">
        <div className="hero-plate">{vehicle.license_plate}</div>
        <div className="hero-info">
          <h1>{vehicle.year} {vehicle.make} {vehicle.model}</h1>
          <div style={{display:'flex', gap:8, marginTop:8, alignItems:'center'}}>
            <span className="badge">{vehicle.color}</span>
            {stolen_flag && <span className="badge badge-danger">STOLEN</span>}
          </div>
        </div>
      </header>

      <div className="stat-tiles">
        <div className="tile"><div className="tile-v">{citations.length}</div><div className="tile-k">Citations</div></div>
        <div className="tile"><div className="tile-v">{flock_scans.length}</div><div className="tile-k">FLOCK Scans</div></div>
        <div className="tile"><div className="tile-v">{persons.length}</div><div className="tile-k">Persons cited</div></div>
        <div className="tile"><div className="tile-v">{arrests.length}</div><div className="tile-k">Linked arrests</div></div>
      </div>

      <section className="card card-pad" style={{marginTop:'var(--pad-lg)'}}>
        <h3>Citations</h3>
        <table className="table">
          <thead><tr><th>Date</th><th>Violation</th><th>Location</th><th>Officer</th></tr></thead>
          <tbody>
            {citations.map((c) => (
              <tr key={c.id} onClick={() => modal.showCitation(c)} style={{cursor:'pointer'}}>
                <td className="mono" style={{fontSize:11}}>{fmtDate(c.citation_date)}</td>
                <td>{c.violation_type}</td>
                <td>{c.location}</td>
                <td>{c.officer ? `Ofc. ${c.officer.last_name}` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card card-pad" style={{marginTop:'var(--pad-lg)'}}>
        <h3>FLOCK Scans</h3>
        <table className="table">
          <thead><tr><th>Time</th><th>Camera</th><th>Hit Type</th><th>Lat/Lng</th></tr></thead>
          <tbody>
            {flock_scans.map((s) => (
              <tr key={s.id} onClick={() => modal.showFlockScan(s)} style={{cursor:'pointer'}}>
                <td className="mono" style={{fontSize:11}}>{fmtDate(s.scan_timestamp)}</td>
                <td>{s.camera ?? '—'}</td>
                <td><span className={`badge ${s.hit_type === 'warrant' ? 'badge-danger' : s.hit_type === 'stolen' ? 'badge-danger' : 'badge-info'}`}>{s.hit_type}</span></td>
                <td className="mono" style={{fontSize:11}}>{s.lat.toFixed(4)}, {s.lng.toFixed(4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card card-pad" style={{marginTop:'var(--pad-lg)'}}>
        <h3>Persons cited driving this vehicle</h3>
        <div style={{display:'flex', flexWrap:'wrap', gap:10}}>
          {persons.map((p) => (
            <Link key={p.id} href={`/person/${p.id}`} className="card card-pad" style={{minWidth:200}}>
              <div style={{fontWeight:600}}>{p.first_name} {p.last_name}</div>
              <div style={{fontSize:11, color:'var(--ink-3)'}}>{p.warrants.length > 0 ? `${p.warrants.length} active warrant(s)` : 'No warrants'}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
