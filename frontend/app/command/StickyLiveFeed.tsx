'use client';
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { fmtTime } from "@/lib/format";
import type { ActivityRecentItem } from "@/lib/types";

export default function StickyLiveFeed() {
  const [items, setItems] = useState<ActivityRecentItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    const tick = async () => {
      try {
        const r = await api.recentActivity(20);
        if (!cancelled) setItems(r.items.slice(0, 14));
      } catch {/* ignore transient fetch errors */}
    };
    tick();
    const id = setInterval(tick, 4200);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  return (
    <div className="live-feed">
      <h3 style={{margin:'0 0 12px', fontSize:13, fontWeight:600, letterSpacing:'0.06em', textTransform:'uppercase', color:'var(--ink-2)'}}>Live Feed</h3>
      <div className="feed-list">
        {items.map((it, i) => (
          <div key={`${it.timestamp}-${i}`} className="feed-item">
            <div className="meta">
              <span className="badge" style={{marginRight:6}}>{it.kind}</span>
              <span>{fmtTime(it.timestamp)}</span>
            </div>
            <div>{it.detail}</div>
            {it.officer && <div style={{color:'var(--ink-3)', fontSize:11, marginTop:2}}>Ofc. {it.officer.last_name} · {it.officer.badge_number}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
