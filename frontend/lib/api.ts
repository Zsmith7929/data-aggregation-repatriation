import type {
  SearchResponse, Person360Response, Vehicle360Response, Officer360Response,
  OfficerActivityResponse, FlockListResponse, ActivityRecentResponse,
  KPIResponse, GraphResponse, LoginResponse, User
} from "./types";

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

function token(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("cpd_jwt");
}

async function jget<T>(p: string): Promise<T> {
  const t = token();
  const r = await fetch(`${BASE}${p}`, {
    headers: t ? { Authorization: `Bearer ${t}` } : {},
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`${r.status} ${p}`);
  return r.json() as Promise<T>;
}

async function jpost<T>(p: string, body: unknown): Promise<T> {
  const t = token();
  const r = await fetch(`${BASE}${p}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(t ? { Authorization: `Bearer ${t}` } : {}) },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`${r.status} ${p}`);
  return r.json() as Promise<T>;
}

export const api = {
  search:          (q: string) => jget<SearchResponse>(`/api/search?q=${encodeURIComponent(q)}`),
  person360:       (id: number) => jget<Person360Response>(`/api/person/${id}/360`),
  vehicle360:      (id: number) => jget<Vehicle360Response>(`/api/vehicle/${id}/360`),
  officer360:      (id: number) => jget<Officer360Response>(`/api/officer/${id}/360`),
  officerActivity: () => jget<OfficerActivityResponse>("/api/analytics/officer-activity"),
  flockScans:      (params: { hit_type?: string; days?: number; limit?: number } = {}) => {
    const q = new URLSearchParams();
    if (params.hit_type) q.set("hit_type", params.hit_type);
    if (params.days != null) q.set("days", String(params.days));
    if (params.limit != null) q.set("limit", String(params.limit));
    const qs = q.toString();
    return jget<FlockListResponse>(`/api/flock/scans${qs ? `?${qs}` : ""}`);
  },
  recentActivity:  (limit = 50) => jget<ActivityRecentResponse>(`/api/activity/recent?limit=${limit}`),
  kpis:            () => jget<KPIResponse>("/api/dashboard/kpis"),
  personGraph:     (id: number) => jget<GraphResponse>(`/api/graph/person/${id}`),
  login:           (username: string, password: string) =>
                     jpost<LoginResponse>("/api/auth/login", { username, password }),
  me:              () => jget<User>("/api/auth/me"),
};
