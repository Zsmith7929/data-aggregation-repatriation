'use client';
import { useEntityModal } from "@/components/EntityDetailModal";

interface Bolo {
  type: "person" | "vehicle";
  id: number;
  initials: string;
  title: string;
  sub: string;
  priority: "critical" | "warn";
}

const BOLOS: Bolo[] = [
  { type: "person", id: 101, initials: "DH", title: "Damian Hollander · FTA warrant", sub: "M/W/40 · 6'0 200lb · last seen Galindo & Concord 2h ago. Approach w/ caution.", priority: "critical" },
  { type: "vehicle", id: 204, initials: "🚗", title: "4BNW338 — Red Ford F-150 (stolen)", sub: "Reported stolen 04/29 · last FLOCK hit Willow Pass W/B 1m ago.", priority: "critical" },
  { type: "person", id: 108, initials: "SH", title: "Sergei Holm · Burglary suspect", sub: "Outstanding warrant 459 PC · prior in Bay Point. Multiple known associates.", priority: "warn" },
  { type: "vehicle", id: 207, initials: "🚗", title: "3VMD710 — Green Subaru Outback", sub: "Suspended license · driver wanted for questioning re: case 2026-04188.", priority: "warn" },
  { type: "person", id: 103, initials: "TB", title: "Theo Bingham · DV warrant", sub: "Hands-on protective order in effect. Do not approach RP residence.", priority: "warn" },
];

export default function BoloCard() {
  const modal = useEntityModal();
  const onClick = (b: Bolo) => {
    if (b.type === "person") modal.showPerson(b.id);
    else modal.showVehicle(b.id);
  };
  return (
    <div className="card bolo-card">
      <div className="card-head">
        <h3 style={{color:'var(--vc-fuchsia)'}}>⚠ Active BOLOs · countywide</h3>
        <span className="badge badge-danger" style={{marginLeft:'auto'}}>{BOLOS.length}</span>
      </div>
      <div className="card-pad">
        <div>
          {BOLOS.map((b, i) => (
            <div key={i} className="bolo-row" onClick={() => onClick(b)}>
              <div className={`ico ${b.type === "vehicle" ? "veh" : "per"}`}>{b.initials}</div>
              <div>
                <div className="title">{b.title}</div>
                <div className="sub">{b.sub}</div>
              </div>
              <span className={`badge ${b.priority === "critical" ? "badge-danger" : "badge-warn"}`}>
                {b.priority === "critical" ? "⚠ CRIT" : "WATCH"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
