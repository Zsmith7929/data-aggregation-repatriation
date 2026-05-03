'use client';
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import type { ActivityRecentItem } from "@/lib/types";

export default function BarChart30d() {
  const [items, setItems] = useState<ActivityRecentItem[]>([]);
  useEffect(() => { api.recentActivity(500).then((r) => setItems(r.items)).catch(() => {}); }, []);

  const buckets = useMemo(() => {
    const days: { day: string; arrests: number; citations: number }[] = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      days.push({ day: d.toISOString().slice(0,10), arrests: 0, citations: 0 });
    }
    const idx = new Map(days.map((d, i) => [d.day, i]));
    for (const it of items) {
      const day = it.timestamp.slice(0, 10);
      const i = idx.get(day);
      if (i === undefined) continue;
      if (it.kind === 'arrest') days[i].arrests++;
      if (it.kind === 'citation') days[i].citations++;
    }
    return days;
  }, [items]);

  const max = Math.max(1, ...buckets.flatMap((b) => [b.arrests, b.citations]));
  const w = 600, h = 180, pad = 24;
  const barW = (w - pad*2) / (buckets.length * 2 + 2);

  return (
    <div className="panel">
      <h3>Arrests vs Citations · last 30 days</h3>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h}>
        {buckets.map((b, i) => {
          const x = pad + i * (barW * 2 + 2);
          const aH = (b.arrests / max) * (h - pad*2);
          const cH = (b.citations / max) * (h - pad*2);
          return (
            <g key={i}>
              <rect x={x} y={h - pad - aH} width={barW} height={aH} fill="var(--vc-fuchsia)" />
              <rect x={x + barW + 1} y={h - pad - cH} width={barW} height={cH} fill="var(--vc-sky)" />
            </g>
          );
        })}
        <line x1={pad} y1={h-pad} x2={w-pad} y2={h-pad} stroke="var(--line)" />
      </svg>
      <div style={{display:'flex', gap:14, fontSize:11, color:'var(--ink-3)', marginTop:8}}>
        <span><span style={{display:'inline-block', width:10, height:10, background:'var(--vc-fuchsia)', marginRight:4, verticalAlign:'middle'}} />Arrests</span>
        <span><span style={{display:'inline-block', width:10, height:10, background:'var(--vc-sky)', marginRight:4, verticalAlign:'middle'}} />Citations</span>
      </div>
    </div>
  );
}
