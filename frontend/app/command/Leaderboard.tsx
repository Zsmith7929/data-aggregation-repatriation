'use client';
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { OfficerActivityRow } from "@/lib/types";

export default function Leaderboard() {
  const [rows, setRows] = useState<OfficerActivityRow[]>([]);
  useEffect(() => { api.officerActivity().then((r) => setRows(r.officer_activity.slice(0, 12))).catch(() => {}); }, []);

  const max = Math.max(1, ...rows.map((r) => r.arrests + r.citations));

  return (
    <div className="panel leaderboard">
      <h3>Officer activity · top 12 (30d)</h3>
      <table className="table">
        <thead>
          <tr><th>Officer</th><th>Badge</th><th>Arrests</th><th>Citations</th><th>Compliance</th><th>Activity</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const total = r.arrests + r.citations;
            return (
              <tr key={r.id}>
                <td>{r.first_name} {r.last_name}</td>
                <td className="mono" style={{fontSize:11}}>{r.badge_number}</td>
                <td>{r.arrests}</td>
                <td>{r.citations}</td>
                <td>{r.compliance}%</td>
                <td className="bar-cell"><div className="bar" style={{width: `${(total/max)*100}%`}} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
