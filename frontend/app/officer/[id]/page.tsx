'use client';
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { RequireAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { useEntityModal } from "@/components/EntityDetailModal";
import { fmtDate } from "@/lib/format";
import type { Officer360Response } from "@/lib/types";
import './officer-detail.css';

export default function OfficerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <RequireAuth><OfficerView officerId={parseInt(id, 10)} /></RequireAuth>;
}

function OfficerView({ officerId }: { officerId: number }) {
  const [data, setData] = useState<Officer360Response | null>(null);
  const modal = useEntityModal();
  useEffect(() => { api.officer360(officerId).then(setData).catch(() => setData(null)); }, [officerId]);

  if (!data) return <div style={{padding:32, color:'var(--ink-3)'}}>Loading officer…</div>;
  const { officer, recent_arrests, citations, evidence_videos, peer_co_responders } = data;

  const compliance = Math.min(100, Math.round((evidence_videos.length / Math.max(1, recent_arrests.length)) * 100));

  return (
    <div className="officer-detail-shell">
      <div className="breadcrumb"><Link href="/command">← Command</Link><span style={{margin:'0 8px', color:'var(--ink-mute)'}}>/</span><span>Officer</span></div>

      <header className="officer-detail-hero">
        <div className="badge-shield">{officer.badge_number}</div>
        <div className="hero-info">
          <h1>Ofc. {officer.first_name} {officer.last_name}</h1>
          <div style={{fontSize:12, opacity:0.85, marginTop:4}}>Concord PD · Patrol Division</div>
        </div>
      </header>

      <div className="stat-tiles">
        <div className="tile"><div className="tile-v">{recent_arrests.length}</div><div className="tile-k">Recent arrests</div></div>
        <div className="tile"><div className="tile-v">{citations.length}</div><div className="tile-k">Recent citations</div></div>
        <div className="tile"><div className="tile-v">{evidence_videos.length}</div><div className="tile-k">Bodycam videos</div></div>
        <div className="tile"><div className="tile-v">{compliance}%</div><div className="tile-k">Compliance</div></div>
      </div>

      <section className="card card-pad" style={{marginTop:'var(--pad-lg)'}}>
        <h3>Recent arrests</h3>
        <table className="table">
          <thead><tr><th>Date</th><th>Offense</th><th>Narrative</th></tr></thead>
          <tbody>
            {recent_arrests.map((a) => (
              <tr key={a.id} onClick={() => modal.showArrest(a)} style={{cursor:'pointer'}}>
                <td className="mono" style={{fontSize:11}}>{fmtDate(a.arrest_date)}</td>
                <td>{a.offense_code}</td>
                <td>{a.narrative.slice(0, 120)}...</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card card-pad" style={{marginTop:'var(--pad-lg)'}}>
        <h3>Peer co-responders</h3>
        <div style={{display:'flex', flexWrap:'wrap', gap:8}}>
          {peer_co_responders.map((p) => (
            <Link key={p.id} href={`/officer/${p.id}`} className="badge" style={{padding:'6px 12px', textDecoration:'none'}}>
              Ofc. {p.last_name} ({p.badge_number})
            </Link>
          ))}
          {peer_co_responders.length === 0 && <div style={{color:'var(--ink-3)'}}>No co-responders found.</div>}
        </div>
      </section>
    </div>
  );
}
