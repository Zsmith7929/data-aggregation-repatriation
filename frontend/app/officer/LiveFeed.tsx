'use client';
import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtTime } from "@/lib/format";
import { useEntityModal } from "@/components/EntityDetailModal";
import type { ActivityRecentItem } from "@/lib/types";

type Filter = "all" | "arrest" | "citation" | "flock" | "mine";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "arrest", label: "Arrests" },
  { key: "citation", label: "Citations" },
  { key: "flock", label: "FLOCK" },
  { key: "mine", label: "Mine" },
];

const SRC_CLASS: Record<string, string> = {
  mark43: "src-mark43",
  crossroads: "src-cross",
  flock: "src-flock",
};

export default function LiveFeed() {
  const [items, setItems] = useState<ActivityRecentItem[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const { user } = useAuth();
  const modal = useEntityModal();

  const load = useCallback(() => {
    api.recentActivity(50).then((r) => setItems(r.items)).catch(() => {});
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 30_000);
    return () => clearInterval(id);
  }, [load]);

  const filtered = useMemo(() => {
    return items.filter((i) => {
      if (filter === "all") return true;
      if (filter === "mine") return user?.badge_number && i.officer?.badge_number === user.badge_number;
      if (filter === "arrest") return i.kind === "arrest";
      if (filter === "citation") return i.kind === "citation";
      if (filter === "flock") return i.kind === "flock_scan";
      return true;
    });
  }, [items, filter, user]);

  const onRowClick = useCallback((it: ActivityRecentItem) => {
    if (it.kind === "arrest") modal.showArrest(it);
    else if (it.kind === "citation") modal.showCitation(it);
    else if (it.kind === "flock_scan") modal.showFlockScan(it);
  }, [modal]);

  return (
    <div className="card full">
      <div className="card-head">
        <h3>Live activity · my beat</h3>
        <span className="badge badge-info">{filtered.length} events</span>
        <div style={{marginLeft:'auto', display:'flex', gap:6}}>
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`pill-btn${filter === f.key ? " on" : ""}`}
              type="button"
              onClick={() => setFilter(f.key)}
              style={{
                fontSize: 11, padding: '4px 10px', borderRadius: 999,
                border: '1px solid var(--line)',
                background: filter === f.key ? 'var(--secondary)' : 'var(--bg-sunken)',
                color: filter === f.key ? '#fff' : 'var(--ink-2)',
                cursor: 'pointer',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div className="card-pad">
        <div className="feed">
          {filtered.length === 0 && (
            <div style={{color:'var(--ink-3)', fontSize:12, padding:'12px 0'}}>No events.</div>
          )}
          {filtered.map((it, idx) => {
            const src = SRC_CLASS[it.source] || "";
            const srcLabel = it.source === "mark43" ? "MARK43" : it.source === "crossroads" ? "CROSSRDS" : "FLOCK";
            const isMine = !!(user?.badge_number && it.officer?.badge_number === user.badge_number);
            return (
              <div
                key={`${it.kind}-${it.timestamp}-${idx}`}
                className="feed-item"
                onClick={() => onRowClick(it)}
              >
                <div className="feed-time">
                  <strong>{fmtTime(it.timestamp)}</strong>
                </div>
                <div>
                  <div className="feed-title">
                    <span className={`src ${src}`}>{srcLabel}</span>
                    {it.detail}
                    {isMine && (
                      <span
                        className="badge"
                        style={{marginLeft:6, background:'var(--vc-green)', color:'#2a4d09', padding:'2px 6px', fontSize:9}}
                      >
                        MINE
                      </span>
                    )}
                  </div>
                  <div className="feed-sub">
                    {it.subject ? `${it.subject.first_name} ${it.subject.last_name}` : ""}
                    {it.officer ? ` · Ofc. ${it.officer.last_name}` : ""}
                    {it.vehicle ? ` · ${it.vehicle.license_plate}` : ""}
                  </div>
                </div>
                <div style={{color:'var(--ink-3)', fontFamily:'var(--mono)', fontSize:11}}>
                  {it.kind === "arrest" ? "BK" : it.kind === "citation" ? "CR" : "FK"}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
