from __future__ import annotations

from typing import Annotated, Literal, Optional

from pydantic import BaseModel, Field


class OfficerOut(BaseModel):
    id: int
    first_name: str
    last_name: str
    badge_number: str


class PersonOut(BaseModel):
    id: int
    first_name: str
    last_name: str
    dob: str  # YYYY-MM-DD
    address: str
    warrants: list[str] = []
    aliases: list[str] = []
    threat_level: int = 1


class VehicleOut(BaseModel):
    id: int
    license_plate: str
    make: str
    model: str
    year: int
    color: str


class ArrestOut(BaseModel):
    id: int
    person_id: int
    officer_id: int
    arrest_date: str
    narrative: str
    offense_code: str
    officer: Optional[OfficerOut] = None  # populated by 360 endpoints


class CitationOut(BaseModel):
    id: int
    person_id: int
    vehicle_id: int
    officer_id: int
    citation_date: str
    violation_type: str
    location: str
    officer: Optional[OfficerOut] = None
    vehicle: Optional[VehicleOut] = None


class FlockScanOut(BaseModel):
    id: int
    vehicle_id: int
    scan_timestamp: str
    lat: float
    lng: float
    hit_type: str  # "warrant" | "stolen" | "suspended_license" | "none"
    camera: Optional[str] = None
    vehicle: Optional[VehicleOut] = None


class EvidenceOut(BaseModel):
    id: int
    arrest_id: int
    officer_id: int
    duration_seconds: int
    upload_date: str
    thumbnail_url: str
    officer: Optional[OfficerOut] = None


class TimelineArrest(ArrestOut):
    event_type: Literal["arrest"] = "arrest"
    timestamp: str


class TimelineCitation(CitationOut):
    event_type: Literal["citation"] = "citation"
    timestamp: str


class TimelineFlock(FlockScanOut):
    event_type: Literal["flock_scan"] = "flock_scan"
    timestamp: str


class TimelineEvidence(EvidenceOut):
    event_type: Literal["evidence_video"] = "evidence_video"
    timestamp: str


TimelineEvent = Annotated[
    TimelineArrest | TimelineCitation | TimelineFlock | TimelineEvidence,
    Field(discriminator="event_type"),
]


class Person360Response(BaseModel):
    person: PersonOut
    timeline: list[TimelineEvent]


class Vehicle360Response(BaseModel):
    vehicle: VehicleOut
    citations: list[CitationOut]
    flock_scans: list[FlockScanOut]
    persons: list[PersonOut]      # persons cited driving this vehicle
    arrests: list[ArrestOut]      # arrests where this vehicle was the linked vehicle
    stolen_flag: bool


class Officer360Response(BaseModel):
    officer: OfficerOut
    recent_arrests: list[ArrestOut]
    citations: list[CitationOut]
    evidence_videos: list[EvidenceOut]
    peer_co_responders: list[OfficerOut]


class GraphNode(BaseModel):
    id: str
    label: str
    sublabel: Optional[str] = None
    type: str  # "Person" | "Vehicle" | "Location" | "Officer" | "Associate" | "Flock"
    primary: bool = False


class GraphEdge(BaseModel):
    source: str
    target: str
    label: str


class GraphResponse(BaseModel):
    nodes: list[GraphNode]
    edges: list[GraphEdge]
    person: PersonOut


class SearchResultPerson(BaseModel):
    type: Literal["person"] = "person"
    id: int
    name: str
    dob: str
    warrants: int  # count


class SearchResultVehicle(BaseModel):
    type: Literal["vehicle"] = "vehicle"
    id: int
    license_plate: str
    details: str  # "{year} {make} {model}"
    color: str


class SearchResultCitation(BaseModel):
    type: Literal["citation"] = "citation"
    id: int
    violation_type: str
    location: str
    date: str


class SearchResultArrest(BaseModel):
    type: Literal["arrest"] = "arrest"
    id: int
    offense_code: str
    narrative: str
    date: str


SearchResult = Annotated[
    SearchResultPerson | SearchResultVehicle | SearchResultCitation | SearchResultArrest,
    Field(discriminator="type"),
]


class SearchResponse(BaseModel):
    results: list[SearchResult]


class OfficerActivityRow(OfficerOut):
    arrests: int
    citations: int
    videos: int
    compliance: int  # 0-100


class OfficerActivityResponse(BaseModel):
    officer_activity: list[OfficerActivityRow]


class TopViolation(BaseModel):
    label: str
    count: int


class SystemHealth(BaseModel):
    mark43: str = "ok"
    crossroads: str = "ok"
    flock: str = "ok"
    evidence: str = "ok"


class KPIResponse(BaseModel):
    arrests_30d: int
    arrests_30d_delta: float          # signed pct
    citations_30d: int
    citations_30d_delta: float
    bodycam_compliance_pct: int
    hotlist_count: int
    top_violations: list[TopViolation]
    system_health: SystemHealth


class ActivityRecentItem(BaseModel):
    kind: Literal["arrest", "citation", "flock_scan"]
    source: Literal["mark43", "crossroads", "flock"]
    timestamp: str
    subject: Optional[PersonOut] = None
    officer: Optional[OfficerOut] = None
    vehicle: Optional[VehicleOut] = None
    detail: str   # short label: "DUI on Galindo St" or "Warrant hit on plate 8KZX449"


class ActivityRecentResponse(BaseModel):
    items: list[ActivityRecentItem]


class FlockListResponse(BaseModel):
    scans: list[FlockScanOut]


class LoginRequest(BaseModel):
    username: str
    password: str


class User(BaseModel):
    id: int
    username: str
    full_name: str
    persona: Literal["officer", "analyst", "command"]
    badge_number: Optional[str] = None


class LoginResponse(BaseModel):
    token: str
    user: User
