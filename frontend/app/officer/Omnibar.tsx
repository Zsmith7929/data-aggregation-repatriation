'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { useEntityModal } from "@/components/EntityDetailModal";
import type { SearchResult } from "@/lib/types";

type Scope = "all" | "person" | "vehicle" | "arrest" | "citation";

const SCOPES: { key: Scope; label: string }[] = [
  { key: "all", label: "All sources" },
  { key: "person", label: "People" },
  { key: "vehicle", label: "Vehicles" },
  { key: "arrest", label: "Arrests" },
  { key: "citation", label: "Citations" },
];

const QUICK_CHIPS = ["Hollander", "8KZX449", "DUI", "Galindo St"];

export default function Omnibar() {
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [results, setResults] = useState<SearchResult[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const modal = useEntityModal();

  // Debounced search.
  useEffect(() => {
    if (!q) { setResults([]); return; }
    const id = setTimeout(() => {
      api.search(q).then((r) => setResults(r.results)).catch(() => setResults([]));
    }, 200);
    return () => clearTimeout(id);
  }, [q]);

  // ⌘K / Ctrl+K focuses input.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: results.length, person: 0, vehicle: 0, arrest: 0, citation: 0 };
    for (const r of results) c[r.type] = (c[r.type] || 0) + 1;
    return c;
  }, [results]);

  const filtered = useMemo(
    () => (scope === "all" ? results : results.filter((r) => r.type === scope)).slice(0, 6),
    [results, scope],
  );

  const onChipClick = useCallback((chip: string) => {
    setQ(chip);
    inputRef.current?.focus();
  }, []);

  const onRowClick = useCallback((r: SearchResult) => {
    if (r.type === "person") modal.showPerson(r.id);
    else if (r.type === "vehicle") modal.showVehicle(r.id);
    else if (r.type === "arrest") modal.showArrest(r);
    else if (r.type === "citation") modal.showCitation(r);
  }, [modal]);

  return (
    <div className="omni-hero">
      <div className="eyebrow">Global search · Mark43 · Crossroads · FLOCK · Evidence.com · DMV</div>
      <div className="omni">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{color:'var(--ink-3)'}}>
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, plate, address, offense, case #…"
          autoComplete="off"
          data-omnibar="true"
        />
        <span className="k-hint"><span className="k">⌘</span> <span className="k">K</span></span>
      </div>
      <div className="omni-scope">
        {SCOPES.map((s) => (
          <button
            key={s.key}
            className={`pill-btn${scope === s.key ? " on" : ""}`}
            onClick={() => setScope(s.key)}
            type="button"
          >
            {s.label}<span className="ct">{q ? counts[s.key] ?? 0 : "—"}</span>
          </button>
        ))}
      </div>
      <div className="omni-results">
        <div className="omni-suggest">
          <strong>Try:</strong>
          {QUICK_CHIPS.map((c) => (
            <span key={c} className="chip" onClick={() => onChipClick(c)}>{c}</span>
          ))}
        </div>
        {!q && (
          <div className="omni-empty">
            Type to search across all systems · or use one of the quick chips above
          </div>
        )}
        {q && filtered.length === 0 && (
          <div className="omni-empty">
            No matches in <strong>{scope}</strong> · try widening scope
          </div>
        )}
        {q && filtered.map((r, i) => {
          let title = "";
          let sub = "";
          if (r.type === "person") {
            title = r.name;
            sub = `DOB ${new Date(r.dob).toLocaleDateString()} · ${r.warrants_count ? "⚠ Active warrant" : "No warrants"}`;
          } else if (r.type === "vehicle") {
            title = r.license_plate;
            sub = `${r.color || ""} ${r.details}`.trim();
          } else if (r.type === "citation") {
            title = `${r.violation_type} — ${r.location}`;
            sub = fmtDate(r.date);
          } else if (r.type === "arrest") {
            title = `${r.offense_code} — ${r.narrative.slice(0, 70)}…`;
            sub = fmtDate(r.date);
          }
          const idKey = `${r.type}-${r.id}`;
          return (
            <div
              key={idKey}
              className={`omni-row${i === 0 ? " active" : ""}`}
              onClick={() => onRowClick(r)}
            >
              <div className={`type-badge type-${r.type}`}>{r.type}</div>
              <div>
                <div style={{fontWeight:600, fontSize:'13.5px'}}>{title}</div>
                <div style={{fontSize:'11.5px', color:'var(--ink-3)', marginTop:2}}>{sub}</div>
              </div>
              <div style={{fontSize:11, color:'var(--ink-3)', fontFamily:'var(--mono)'}}>↵ open</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
