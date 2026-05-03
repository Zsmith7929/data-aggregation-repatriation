'use client';
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { TopViolation } from "@/lib/types";

const COLORS = ['#1a1a4f', '#4cb4e7', '#b6e84d', '#e6007e', '#f59e0b'];

export default function DonutChart() {
  const [violations, setViolations] = useState<TopViolation[]>([]);
  useEffect(() => { api.kpis().then((k) => setViolations(k.top_violations)).catch(() => {}); }, []);

  const total = violations.reduce((s, v) => s + v.count, 0) || 1;
  let cumulative = 0;
  const r = 60, cx = 90, cy = 90, stroke = 22;

  return (
    <div className="panel">
      <h3>Top violation types · 30d</h3>
      <div style={{display:'flex', alignItems:'center', gap:16}}>
        <svg width={180} height={180}>
          {violations.map((v, i) => {
            const start = (cumulative / total) * 2 * Math.PI;
            cumulative += v.count;
            const end = (cumulative / total) * 2 * Math.PI;
            const x1 = cx + r * Math.cos(start - Math.PI/2);
            const y1 = cy + r * Math.sin(start - Math.PI/2);
            const x2 = cx + r * Math.cos(end - Math.PI/2);
            const y2 = cy + r * Math.sin(end - Math.PI/2);
            const large = end - start > Math.PI ? 1 : 0;
            return (
              <path key={i}
                d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`}
                stroke={COLORS[i % COLORS.length]} strokeWidth={stroke} fill="none" />
            );
          })}
          <text x={cx} y={cy + 4} textAnchor="middle" fontFamily="var(--display)" fontSize="20">{total}</text>
        </svg>
        <div style={{display:'flex', flexDirection:'column', gap:6}}>
          {violations.map((v, i) => (
            <div key={v.label} style={{display:'flex', alignItems:'center', gap:6, fontSize:12}}>
              <span style={{width:10, height:10, background:COLORS[i % COLORS.length]}} />
              <span>{v.label}</span>
              <span style={{color:'var(--ink-3)', marginLeft:'auto'}}>{v.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
