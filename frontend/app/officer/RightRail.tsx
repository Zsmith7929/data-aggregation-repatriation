'use client';
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { fmtTime } from "@/lib/format";
import { useEntityModal } from "@/components/EntityDetailModal";
import type { FlockScan } from "@/lib/types";

const TEN_CODES: { c: string; l: string }[] = [
  { c: "10-4", l: "Acknowledged" },
  { c: "10-7", l: "Out of service" },
  { c: "10-8", l: "In service" },
  { c: "10-20", l: "Location" },
  { c: "10-43", l: "Warrant" },
  { c: "10-50", l: "Arrest" },
];

export default function RightRail() {
  const [hot, setHot] = useState<FlockScan[]>([]);
  const modal = useEntityModal();

  useEffect(() => {
    Promise.all([
      api.flockScans({ hit_type: "warrant", limit: 5 }).catch(() => ({ scans: [] })),
      api.flockScans({ hit_type: "stolen", limit: 5 }).catch(() => ({ scans: [] })),
    ]).then(([w, s]) => {
      const merged = [...w.scans, ...s.scans]
        .sort((a, b) => (a.scan_timestamp < b.scan_timestamp ? 1 : -1))
        .slice(0, 6);
      setHot(merged);
    });
  }, []);

  return (
    <aside className="rail">
      <div className="card">
        <div className="card-head">
          <h3>Roll-call briefing</h3>
          <span className="badge" style={{marginLeft:'auto'}}>04:00 watch</span>
        </div>
        <div className="card-pad">
          <div className="briefing">
            <p><span className="tag">Priority</span> <strong>Increased ALPR coverage</strong> on Monument corridor through 06/15. Three stolen-vehicle hits in the last 72h — log all stops, clearing in Mark43 within 30min.</p>
            <p><span className="tag">Watch</span> <strong>Damian Hollander</strong> (DOB 04/19/86) has FTA warrant active. Vehicle <em>8KZX449</em> last scanned at FLOCK-CON-04. Approach with caution — prior 11350 HS.</p>
            <p><span className="tag">Reminder</span> Body-worn camera audit is Tuesday. Tag and upload all clips within 24h of incident close.</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h3>Hot plates · my beat</h3>
          <span className="badge" style={{marginLeft:'auto'}}>last 24h</span>
        </div>
        <div className="card-pad">
          <div className="hotlist">
            {hot.length === 0 && (
              <div style={{color:'var(--ink-3)', fontSize:12}}>No active hits.</div>
            )}
            {hot.map((s) => {
              const pillCls = s.hit_type === "stolen" ? "badge-danger" : "badge-warn";
              return (
                <div key={s.id} className="hotlist-row" onClick={() => modal.showFlockScan(s)}>
                  <span className="plate">{s.vehicle?.license_plate ?? "?"}</span>
                  <span><span className={`badge ${pillCls}`} style={{fontSize:9}}>{s.hit_type.replace(/_/g, " ")}</span></span>
                  <span className="when">{fmtTime(s.scan_timestamp)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head"><h3>10-codes · quick</h3></div>
        <div className="card-pad">
          <div className="ten-grid">
            {TEN_CODES.map((t) => (
              <div key={t.c} className="ten">
                <div className="c">{t.c}</div>
                <div className="l">{t.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h3>Pending tasks</h3>
          <span className="badge badge-warn" style={{marginLeft:'auto'}}>3</span>
        </div>
        <div className="card-pad" style={{fontSize:'12.5px'}}>
          <div style={{display:'flex', gap:10, padding:'8px 0', borderBottom:'1px solid var(--line)'}}>
            <input type="checkbox" style={{marginTop:3}} />
            <div style={{flex:1}}>
              <div style={{fontWeight:600}}>Tag bodycam EV-8001</div>
              <div style={{color:'var(--ink-3)', fontSize:11}}>Linked to BK-5001 · uploaded 2h ago</div>
            </div>
          </div>
          <div style={{display:'flex', gap:10, padding:'8px 0', borderBottom:'1px solid var(--line)'}}>
            <input type="checkbox" style={{marginTop:3}} />
            <div style={{flex:1}}>
              <div style={{fontWeight:600}}>Submit supplemental — case 2026-04188</div>
              <div style={{color:'var(--ink-3)', fontSize:11}}>Due 17:00</div>
            </div>
          </div>
          <div style={{display:'flex', gap:10, padding:'8px 0'}}>
            <input type="checkbox" style={{marginTop:3}} />
            <div style={{flex:1}}>
              <div style={{fontWeight:600}}>Approve citation CR-6010</div>
              <div style={{color:'var(--ink-3)', fontSize:11}}>Crossroads · supervisor signoff</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
