'use client';
import type { User } from "@/lib/types";

export default function StatusStrip({ user }: { user: User }) {
  const initials = user.full_name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const badge = user.badge_number ?? "—";
  return (
    <div className="status-strip">
      <div className="me">
        <div className="av">{initials}</div>
        <div className="me-text">
          <strong>{user.full_name}</strong>
          <small>Badge {badge} · Unit 4-A-12 · Patrol</small>
        </div>
      </div>
      <span className="pill"><span className="dot dot-clear"></span> On duty · 4h 22m</span>
      <span className="pill">Beat <strong style={{marginLeft:4}}>3 — Downtown / Todos Santos</strong></span>
      <span className="pill">📍 Concord Ave &amp; Galindo</span>
      <button className="toggle-shift" type="button">10-7 End shift</button>
    </div>
  );
}
