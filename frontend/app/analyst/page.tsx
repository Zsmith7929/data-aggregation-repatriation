'use client';
import { useState } from "react";
import { RequireAuth } from "@/lib/auth";
import FilterRail from "./FilterRail";
import ResultsTabs from "./ResultsTabs";
import LinkGraph from "./LinkGraph";
import './analyst.css';

export default function AnalystPage() {
  return (
    <RequireAuth roles={['analyst', 'command']}>
      <AnalystInner />
    </RequireAuth>
  );
}

function AnalystInner() {
  const [activePersonId, setActivePersonId] = useState<number | null>(101);
  return (
    <div className="analyst-shell">
      <FilterRail />
      <div className="analyst-main">
        <div className="analyst-toolbar">
          <h2 className="display" style={{margin:0, fontSize:20}}>Analyst Workspace</h2>
          <span className="badge badge-info">Cross-system query</span>
          <div style={{flex:1}} />
          <button className="btn btn-sm">Export CSV</button>
          <button className="btn btn-sm">Save query</button>
        </div>
        <ResultsTabs onSelectPerson={setActivePersonId} />
        <div className="analyst-graph-wrap">
          {activePersonId ? (
            <LinkGraph personId={activePersonId} />
          ) : (
            <div style={{padding:32, color:'var(--ink-3)'}}>Click a row to load graph</div>
          )}
        </div>
      </div>
    </div>
  );
}
