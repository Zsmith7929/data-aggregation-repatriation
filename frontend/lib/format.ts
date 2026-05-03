const BASELINE = new Date("2026-04-30T18:00:00-07:00");

export function fmtTime(iso: string): string {
  const d = new Date(iso);
  const diff = (BASELINE.getTime() - d.getTime()) / 1000;
  if (diff < 60) return `${Math.round(diff)}s ago`;
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`;
  if (diff < 86400 * 30) return `${Math.round(diff / 86400)}d ago`;
  return d.toLocaleDateString();
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit",
  });
}

export function fmtAge(dob: string): number {
  const d = new Date(dob);
  const now = new Date("2026-04-30");
  return Math.floor((now.getTime() - d.getTime()) / (365.25 * 24 * 3600 * 1000));
}
