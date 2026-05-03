'use client';
import { useState } from "react";

export default function FilterRail() {
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d' | 'YTD'>('30d');
  const [beat, setBeat] = useState<string>('Downtown');

  return (
    <aside className="filter-rail">
      <div className="filter-group">
        <h4>Saved queries</h4>
        <ul className="saved-q">
          <li>★ DUI subjects · 90d</li>
          <li>Stolen-vehicle FLOCK hits</li>
          <li>Co-arrestees · Galindo corridor</li>
          <li>Repeat 459 PC suspects</li>
        </ul>
      </div>

      <div className="filter-group">
        <h4>Date range</h4>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:6, marginTop:6}}>
          <label className="field">From<input className="input" type="date" defaultValue="2026-02-01" /></label>
          <label className="field">To<input className="input" type="date" defaultValue="2026-04-30" /></label>
        </div>
        <div className="pill-row">
          {(['7d', '30d', '90d', 'YTD'] as const).map((r) => (
            <button
              key={r}
              type="button"
              className={`pill-btn${dateRange === r ? ' on' : ''}`}
              onClick={() => setDateRange(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h4>Source systems</h4>
        <label className="check-row"><input type="checkbox" defaultChecked /> Mark43 · Arrests</label>
        <label className="check-row"><input type="checkbox" defaultChecked /> Crossroads · Citations</label>
        <label className="check-row"><input type="checkbox" defaultChecked /> FLOCK · Scans</label>
        <label className="check-row"><input type="checkbox" /> Evidence.com · Videos</label>
      </div>

      <div className="filter-group">
        <h4>Charge / violation</h4>
        <select className="select" multiple style={{height:120, width:'100%'}}>
          <option>23152 VC — DUI</option>
          <option>245 PC — Assault</option>
          <option>459 PC — Burglary</option>
          <option>11350 HS — Possession</option>
          <option>10-50 — Wanted</option>
          <option>10-43 — Warrant Service</option>
          <option>273.5 PC — DV</option>
        </select>
      </div>

      <div className="filter-group">
        <h4>Issuing officer</h4>
        <input className="input" placeholder="Filter by name or badge…" style={{width:'100%'}} />
        <div className="pill-row">
          <button className="pill-btn on">Reyes (412-088)</button>
          <button className="pill-btn">Okafor</button>
          <button className="pill-btn">Iverson</button>
        </div>
      </div>

      <div className="filter-group">
        <h4>Beat / Location</h4>
        <div className="pill-row">
          {['Downtown', 'Monument', 'Willow Pass', 'Clayton Rd'].map((b) => (
            <button
              key={b}
              type="button"
              className={`pill-btn${beat === b ? ' on' : ''}`}
              onClick={() => setBeat(b)}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <div style={{display:'flex', gap:8, marginTop:14}}>
        <button className="btn btn-primary" style={{flex:1}}>Run query</button>
        <button className="btn">Reset</button>
      </div>
    </aside>
  );
}
