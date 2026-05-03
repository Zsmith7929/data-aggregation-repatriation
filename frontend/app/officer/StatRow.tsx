'use client';
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { KPIResponse } from "@/lib/types";

export default function StatRow() {
  const [kpis, setKpis] = useState<KPIResponse | null>(null);

  useEffect(() => {
    api.kpis().then(setKpis).catch(() => setKpis(null));
  }, []);

  const fmt = (n?: number) => (n == null ? "—" : String(n));
  const delta = (n?: number) => {
    if (n == null) return "—";
    const sign = n >= 0 ? "+" : "";
    return `${sign}${n}% vs prev`;
  };

  return (
    <div className="stat-row">
      <div className="stat">
        <div className="v">{fmt(kpis?.arrests_30d)}</div>
        <div className="k">My arrests · 30d</div>
        <div className={`delta${(kpis?.arrests_30d_delta ?? 0) < 0 ? " down" : ""}`}>
          {delta(kpis?.arrests_30d_delta)}
        </div>
      </div>
      <div className="stat">
        <div className="v">{fmt(kpis?.citations_30d)}</div>
        <div className="k">My citations · 30d</div>
        <div className={`delta${(kpis?.citations_30d_delta ?? 0) < 0 ? " down" : ""}`}>
          {delta(kpis?.citations_30d_delta)}
        </div>
      </div>
      <div className="stat">
        <div className="v">2</div>
        <div className="k">Pending bodycam uploads</div>
        <div className="delta down">awaiting tag</div>
      </div>
      <div className="stat">
        <div className="v">{fmt(kpis?.hotlist_count)}</div>
        <div className="k">FLOCK hits · my beat · 24h</div>
        <div className="delta">unresolved</div>
      </div>
    </div>
  );
}
