'use client';
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useEntityModal } from "@/components/EntityDetailModal";
import { fmtDate } from "@/lib/format";
import type { ActivityRecentItem } from "@/lib/types";

type TabKind = 'arrest' | 'citation' | 'flock_scan';

const TAB_LABELS: Record<TabKind, string> = {
  arrest: 'Mark43 Arrests',
  citation: 'Crossroads Citations',
  flock_scan: 'FLOCK Scans',
};

export default function ResultsTabs({ onSelectPerson }: { onSelectPerson: (id: number) => void }) {
  const [items, setItems] = useState<ActivityRecentItem[]>([]);
  const [tab, setTab] = useState<TabKind>('arrest');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const modal = useEntityModal();

  useEffect(() => {
    api.recentActivity(200).then((r) => setItems(r.items)).catch(() => {});
  }, []);

  const counts: Record<TabKind, number> = {
    arrest: items.filter((i) => i.kind === 'arrest').length,
    citation: items.filter((i) => i.kind === 'citation').length,
    flock_scan: items.filter((i) => i.kind === 'flock_scan').length,
  };

  const filtered = items.filter((i) => i.kind === tab);

  return (
    <div className="results-card">
      <div className="results-tabs">
        {(['arrest', 'citation', 'flock_scan'] as const).map((t) => (
          <button
            key={t}
            className={tab === t ? 'active' : ''}
            onClick={() => { setTab(t); setSelectedIdx(null); }}
          >
            {TAB_LABELS[t]} <span style={{opacity: 0.6, marginLeft: 4}}>({counts[t]})</span>
          </button>
        ))}
      </div>
      <div className="results-table-wrap scroll">
        <table className="table">
          <thead>
            <tr>
              <th>Date / Time</th>
              <th>Source</th>
              <th>Subject</th>
              <th>Detail</th>
              <th>Officer</th>
              <th>Vehicle</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={6} style={{padding: 22, textAlign: 'center', color: 'var(--ink-3)'}}>No results.</td></tr>
            )}
            {filtered.slice(0, 80).map((it, i) => {
              const sourceClass =
                it.source === 'mark43' ? 'badge-danger'
                : it.source === 'crossroads' ? 'badge-positive'
                : 'badge-info';
              return (
                <tr
                  key={i}
                  className={selectedIdx === i ? 'selected' : ''}
                  style={{cursor: it.subject ? 'pointer' : 'default'}}
                  onClick={() => {
                    setSelectedIdx(i);
                    if (it.subject) {
                      onSelectPerson(it.subject.id);
                    }
                    if (it.kind === 'arrest') modal.showArrest(it);
                    else if (it.kind === 'citation') modal.showCitation(it);
                    else if (it.kind === 'flock_scan') modal.showFlockScan(it);
                  }}
                >
                  <td className="mono" style={{fontSize: 11}}>{fmtDate(it.timestamp)}</td>
                  <td><span className={`badge ${sourceClass}`}>{it.source}</span></td>
                  <td style={{fontWeight: 600}}>{it.subject ? `${it.subject.first_name} ${it.subject.last_name}` : '—'}</td>
                  <td>{it.detail}</td>
                  <td>{it.officer ? `Ofc. ${it.officer.last_name}` : '—'}</td>
                  <td className="mono" style={{fontSize: 11}}>{it.vehicle?.license_plate ?? '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
