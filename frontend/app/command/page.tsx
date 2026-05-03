'use client';
import { RequireAuth } from "@/lib/auth";
import KPIRow from "./KPIRow";
import BarChart30d from "./BarChart30d";
import DonutChart from "./DonutChart";
import HotlistMap from "./HotlistMap";
import Leaderboard from "./Leaderboard";
import StickyLiveFeed from "./StickyLiveFeed";
import './command.css';

export default function CommandPage() {
  return (
    <RequireAuth roles={['command']}>
      <div className="command-shell">
        <main className="command-main">
          <header className="command-header">
            <h1 className="display" style={{margin:0, fontSize:24}}>Command Dashboard</h1>
            <div style={{flex:1}} />
            <div style={{display:'flex', gap:6}}>
              {(['7d','30d','YTD'] as const).map(r => (
                <button key={r} className="btn btn-sm">{r}</button>
              ))}
              <button className="btn btn-primary btn-sm">Export brief</button>
            </div>
          </header>
          <KPIRow />
          <div className="panels-grid">
            <BarChart30d />
            <DonutChart />
            <HotlistMap />
            <Leaderboard />
          </div>
        </main>
        <aside className="command-rail">
          <StickyLiveFeed />
        </aside>
      </div>
    </RequireAuth>
  );
}
