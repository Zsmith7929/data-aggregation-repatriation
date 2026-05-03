'use client';
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useEntityModal } from "@/components/EntityDetailModal";
import { fmtAge, fmtDate, fmtTime } from "@/lib/format";
import type { Person360Response, TimelineEvent } from "@/lib/types";

type Tab = 'timeline' | 'associates' | 'vehicles' | 'locations' | 'evidence';

export default function PersonView({ personId }: { personId: number }) {
  const [data, setData] = useState<Person360Response | null>(null);
  const [tab, setTab] = useState<Tab>('timeline');
  const modal = useEntityModal();

  useEffect(() => {
    api.person360(personId).then(setData).catch(() => setData(null));
  }, [personId]);

  if (!data) return <div style={{padding:32, color:'var(--ink-3)'}}>Loading dossier…</div>;

  const { person, timeline } = data;
  const arrests = timeline.filter((e): e is Extract<TimelineEvent, {event_type: 'arrest'}> => e.event_type === 'arrest');
  const citations = timeline.filter((e): e is Extract<TimelineEvent, {event_type: 'citation'}> => e.event_type === 'citation');
  const flock = timeline.filter((e): e is Extract<TimelineEvent, {event_type: 'flock_scan'}> => e.event_type === 'flock_scan');
  const evidence = timeline.filter((e): e is Extract<TimelineEvent, {event_type: 'evidence_video'}> => e.event_type === 'evidence_video');

  const vehicleSet = new Map<number, NonNullable<Extract<TimelineEvent, {event_type: 'citation'}>['vehicle']>>();
  citations.forEach((c) => { if (c.vehicle) vehicleSet.set(c.vehicle.id, c.vehicle); });
  const vehicles = [...vehicleSet.values()];

  const locations = [...new Set(citations.map((c) => c.location))];

  // Risk score: warrants weight 30 each + threat_level * 15 + arrest count * 5
  const riskScore = Math.min(100, person.warrants.length * 30 + (person.threat_level - 1) * 15 + arrests.length * 5);

  return (
    <div className="person-shell">
      <div className="breadcrumb">
        <Link href="/officer">← Officer</Link>
        <span style={{margin:'0 8px', color:'var(--ink-mute)'}}>/</span>
        <span>Person Dossier</span>
      </div>

      {person.warrants.length > 0 && (
        <div className="alert-banner">
          <strong>⚠ Active Warrants:</strong> {person.warrants.join(' · ')}
        </div>
      )}

      <header className="person-hero">
        <div className="hero-mug">{person.first_name[0]}{person.last_name[0]}</div>
        <div className="hero-info">
          <h1>{person.first_name} {person.last_name}</h1>
          <div className="hero-meta">
            <span>Age {fmtAge(person.dob)}</span>
            <span>·</span>
            <span>DOB {person.dob}</span>
            <span>·</span>
            <span>{person.address}</span>
          </div>
          <div style={{display:'flex', gap:8, marginTop:12, flexWrap:'wrap'}}>
            <span className={`badge ${person.threat_level === 3 ? 'badge-danger' : person.threat_level === 2 ? 'badge-warn' : 'badge-info'}`}>
              Threat L{person.threat_level}
            </span>
            {person.aliases.map((a) => <span key={a} className="badge">AKA: {a}</span>)}
          </div>
        </div>
        <div className="hero-actions">
          <button className="btn btn-primary btn-sm">Add to BOLO</button>
          <button className="btn btn-sm">Print summary</button>
        </div>
      </header>

      <div className="stat-tiles">
        <div className="tile"><div className="tile-v">{arrests.length}</div><div className="tile-k">Arrests</div></div>
        <div className="tile"><div className="tile-v">{citations.length}</div><div className="tile-k">Citations</div></div>
        <div className="tile"><div className="tile-v">{flock.length}</div><div className="tile-k">FLOCK Scans</div></div>
        <div className="tile"><div className="tile-v">{evidence.length}</div><div className="tile-k">Bodycam</div></div>
      </div>

      <div className="person-grid">
        <main className="person-main card">
          <div className="card-head" style={{padding:0, border:'none'}}>
            <div style={{display:'flex', gap:6, padding:'12px 18px', borderBottom:'1px solid var(--line)', overflowX:'auto'}}>
              {(['timeline','associates','vehicles','locations','evidence'] as const).map(t => (
                <button key={t}
                  className="btn btn-sm"
                  style={{background: tab===t ? 'var(--vc-violet)' : undefined, color: tab===t ? '#fff' : undefined, textTransform:'capitalize'}}
                  onClick={() => setTab(t)}>{t}</button>
              ))}
            </div>
          </div>
          <div style={{padding:'14px 18px'}}>
            {tab === 'timeline' && (
              <div style={{display:'flex', flexDirection:'column', gap:10}}>
                {timeline.map((e, i) => (
                  <div key={i} className="timeline-item" onClick={() => {
                    if (e.event_type === 'arrest') modal.showArrest(e);
                    else if (e.event_type === 'citation') modal.showCitation(e);
                    else if (e.event_type === 'flock_scan') modal.showFlockScan(e);
                    else modal.showEvidence(e);
                  }}>
                    <div style={{display:'flex', gap:8, alignItems:'baseline'}}>
                      <span className="badge" style={{minWidth:80, textAlign:'center'}}>{e.event_type.replace('_', ' ')}</span>
                      <span style={{fontSize:12, color:'var(--ink-3)'}}>{fmtDate(e.timestamp)}</span>
                      <span style={{marginLeft:'auto', fontSize:11, color:'var(--ink-3)'}}>{fmtTime(e.timestamp)}</span>
                    </div>
                    <div style={{marginTop:4, fontSize:13}}>
                      {e.event_type === 'arrest' && <>{e.offense_code} — {e.narrative.slice(0, 120)}...</>}
                      {e.event_type === 'citation' && <>{e.violation_type} on {e.location}</>}
                      {e.event_type === 'flock_scan' && <>{e.hit_type} hit at {e.camera}</>}
                      {e.event_type === 'evidence_video' && <>Bodycam · {Math.round(e.duration_seconds/60)} min</>}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {tab === 'associates' && (
              <div style={{color:'var(--ink-3)', fontSize:13}}>
                Co-arrestees and known associates appear here. (Use the analyst link graph for full picture.)
              </div>
            )}
            {tab === 'vehicles' && (
              <div style={{display:'flex', flexDirection:'column', gap:8}}>
                {vehicles.map((v) => (
                  <div key={v.id} className="card card-pad" style={{cursor:'pointer'}} onClick={() => window.location.assign(`/vehicle/${v.id}`)}>
                    <strong className="mono">{v.license_plate}</strong>
                    <span style={{marginLeft:8, color:'var(--ink-3)'}}>{v.year} {v.make} {v.model} · {v.color}</span>
                  </div>
                ))}
                {vehicles.length === 0 && <div style={{color:'var(--ink-3)'}}>No vehicles linked.</div>}
              </div>
            )}
            {tab === 'locations' && (
              <ul style={{listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:6}}>
                {locations.map((l) => (
                  <li key={l} style={{padding:'6px 10px', border:'1px solid var(--line)', borderRadius:4, fontSize:13, cursor:'pointer'}} onClick={() => modal.showLocation(l)}>{l}</li>
                ))}
                {locations.length === 0 && <div style={{color:'var(--ink-3)'}}>No locations linked.</div>}
              </ul>
            )}
            {tab === 'evidence' && (
              <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))', gap:12}}>
                {evidence.map((e) => (
                  <div key={e.id} className="card card-pad" style={{cursor:'pointer'}} onClick={() => modal.showEvidence(e)}>
                    <div style={{aspectRatio:'16/9', background:'var(--bg-sunken)', borderRadius:6, marginBottom:6, display:'grid', placeItems:'center', color:'var(--ink-3)'}}>📹</div>
                    <div style={{fontSize:12}}>{Math.round(e.duration_seconds/60)} min</div>
                    <div style={{fontSize:11, color:'var(--ink-3)'}}>{fmtDate(e.upload_date)}</div>
                  </div>
                ))}
                {evidence.length === 0 && <div style={{color:'var(--ink-3)'}}>No evidence linked.</div>}
              </div>
            )}
          </div>
        </main>

        <aside className="person-rail">
          <div className="card card-pad">
            <div className="eyebrow" style={{marginBottom:8}}>Risk assessment</div>
            <div style={{position:'relative', height:24, background:'var(--bg-sunken)', borderRadius:999, overflow:'hidden'}}>
              <div style={{position:'absolute', left:0, top:0, bottom:0, width:`${riskScore}%`, background:`linear-gradient(90deg, var(--positive), var(--warning), var(--danger))`}} />
              <div style={{position:'absolute', left:`${riskScore}%`, top:0, bottom:0, width:2, background:'#fff', boxShadow:'0 0 0 1px rgba(0,0,0,0.2)'}} />
            </div>
            <div style={{marginTop:8, fontSize:12, color:'var(--ink-3)'}}>Score {riskScore}/100 — based on warrants, prior arrests, threat level.</div>
          </div>
          <div className="card card-pad" style={{marginTop:12}}>
            <div className="eyebrow" style={{marginBottom:8}}>Quick Links</div>
            <Link href={`/analyst`} style={{display:'block', padding:'4px 0', fontSize:13}}>→ Open in analyst graph</Link>
          </div>
          <div className="card card-pad" style={{marginTop:12}}>
            <div className="eyebrow" style={{marginBottom:8}}>Notes</div>
            <textarea className="input" rows={4} placeholder="Add a case note…" />
          </div>
        </aside>
      </div>
    </div>
  );
}
