export interface Officer {
  id: number;
  first_name: string;
  last_name: string;
  badge_number: string;
}

export interface Person {
  id: number;
  first_name: string;
  last_name: string;
  dob: string;
  address: string;
  warrants: string[];
  aliases: string[];
  threat_level: number;
}

export interface Vehicle {
  id: number;
  license_plate: string;
  make: string;
  model: string;
  year: number;
  color: string;
}

export interface Arrest {
  id: number;
  person_id: number;
  officer_id: number;
  arrest_date: string;
  narrative: string;
  offense_code: string;
  officer?: Officer | null;
}

export interface Citation {
  id: number;
  person_id: number;
  vehicle_id: number;
  officer_id: number;
  citation_date: string;
  violation_type: string;
  location: string;
  officer?: Officer | null;
  vehicle?: Vehicle | null;
}

export interface FlockScan {
  id: number;
  vehicle_id: number;
  scan_timestamp: string;
  lat: number;
  lng: number;
  hit_type: "warrant" | "stolen" | "suspended_license" | "none" | string;
  camera?: string | null;
  vehicle?: Vehicle | null;
}

export interface Evidence {
  id: number;
  arrest_id: number;
  officer_id: number;
  duration_seconds: number;
  upload_date: string;
  thumbnail_url: string;
  officer?: Officer | null;
}

export type TimelineEvent =
  | (Arrest & { event_type: "arrest"; timestamp: string })
  | (Citation & { event_type: "citation"; timestamp: string })
  | (FlockScan & { event_type: "flock_scan"; timestamp: string })
  | (Evidence & { event_type: "evidence_video"; timestamp: string });

export interface Person360Response { person: Person; timeline: TimelineEvent[]; }
export interface Vehicle360Response {
  vehicle: Vehicle; citations: Citation[]; flock_scans: FlockScan[];
  persons: Person[]; arrests: Arrest[]; stolen_flag: boolean;
}
export interface Officer360Response {
  officer: Officer; recent_arrests: Arrest[]; citations: Citation[];
  evidence_videos: Evidence[]; peer_co_responders: Officer[];
}

export interface GraphNode {
  id: string; label: string; sublabel?: string | null;
  type: "Person" | "Vehicle" | "Location" | "Officer" | "Associate" | "Flock" | string;
  primary?: boolean;
}
export interface GraphEdge { source: string; target: string; label: string; }
export interface GraphResponse { nodes: GraphNode[]; edges: GraphEdge[]; person: Person; }

export type SearchResult =
  | { type: "person"; id: number; name: string; dob: string; warrants_count: number }
  | { type: "vehicle"; id: number; license_plate: string; details: string; color: string }
  | { type: "citation"; id: number; violation_type: string; location: string; date: string }
  | { type: "arrest"; id: number; offense_code: string; narrative: string; date: string };
export interface SearchResponse { results: SearchResult[]; }

export interface OfficerActivityRow extends Officer { arrests: number; citations: number; videos: number; compliance: number; }
export interface OfficerActivityResponse { officer_activity: OfficerActivityRow[]; }

export interface TopViolation { label: string; count: number; }
export interface SystemHealth { mark43: string; crossroads: string; flock: string; evidence: string; }
export interface KPIResponse {
  arrests_30d: number; arrests_30d_delta: number;
  citations_30d: number; citations_30d_delta: number;
  bodycam_compliance_pct: number; hotlist_count: number;
  top_violations: TopViolation[]; system_health: SystemHealth;
}

export interface ActivityRecentItem {
  kind: "arrest" | "citation" | "flock_scan";
  source: "mark43" | "crossroads" | "flock";
  timestamp: string;
  subject?: Person | null;
  officer?: Officer | null;
  vehicle?: Vehicle | null;
  detail: string;
}
export interface ActivityRecentResponse { items: ActivityRecentItem[]; }
export interface FlockListResponse { scans: FlockScan[]; }

export interface User {
  id: number;
  username: string;
  full_name: string;
  persona: "officer" | "analyst" | "command";
  badge_number?: string | null;
}
export interface LoginRequest { username: string; password: string; }
export interface LoginResponse { token: string; user: User; }
