'use client';
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { KPIResponse } from "@/lib/types";

function Sparkline({ data, color }: { data: number[]; color: string }) {
  if (data.length === 0) return null;
  const max = Math.max(...data, 1);
  const w = 120, h = 28;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * h}`).join(' ');
  return (
    <svg width={w} height={h} style={{display:'block', marginTop:4}}>
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}

export default function KPIRow() {
  const [k, setK] = useState<KPIResponse | null>(null);
  useEffect(() => { api.kpis().then(setK).catch(() => {}); }, []);
  if (!k) return <div className="kpi-row"><div className="kpi-card">Loading…</div></div>;

  const card = (label: string, value: number | string, delta: number | null, color: string) => {
    const seedBase = typeof value === 'number' ? value : 50;
    const seed = Array.from({length: 10}, (_, i) => Math.abs(Math.sin(i + seedBase)) * seedBase);
    return (
      <div className="kpi-card" key={label}>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value}</div>
        {delta !== null && (
          <div className={`kpi-delta ${delta >= 0 ? 'up' : 'down'}`}>{delta >= 0 ? '+' : ''}{delta}% vs prev 30d</div>
        )}
        <Sparkline data={seed} color={color} />
      </div>
    );
  };

  return (
    <div className="kpi-row">
      {card('Arrests · 30d', k.arrests_30d, k.arrests_30d_delta, 'var(--vc-violet)')}
      {card('Citations · 30d', k.citations_30d, k.citations_30d_delta, 'var(--vc-sky)')}
      {card('Bodycam Compliance', `${k.bodycam_compliance_pct}%`, null, 'var(--vc-green)')}
      {card('Hotlist (active vehicles)', k.hotlist_count, null, 'var(--vc-fuchsia)')}
    </div>
  );
}
