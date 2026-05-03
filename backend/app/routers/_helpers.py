"""Row → Pydantic helpers shared across routers. Keep this file small —
each helper is a thin sqlite3.Row → model adapter, not business logic."""
import json

from ..models import (
    PersonOut, OfficerOut, VehicleOut,
    ArrestOut, CitationOut, FlockScanOut, EvidenceOut,
)


def person_out(row) -> PersonOut:
    return PersonOut(
        id=row["id"],
        first_name=row["first_name"],
        last_name=row["last_name"],
        dob=row["dob"],
        address=row["address"],
        warrants=json.loads(row["warrants"] or "[]"),
        aliases=json.loads(row["aliases"] or "[]"),
        threat_level=row["threat_level"] or 1,
    )


def officer_out(row) -> OfficerOut:
    return OfficerOut(
        id=row["id"],
        first_name=row["first_name"],
        last_name=row["last_name"],
        badge_number=row["badge_number"],
    )


def vehicle_out(row) -> VehicleOut:
    return VehicleOut(
        id=row["id"],
        license_plate=row["license_plate"],
        make=row["make"],
        model=row["model"],
        year=row["year"],
        color=row["color"],
    )


def arrest_out(row, officer: OfficerOut | None = None) -> ArrestOut:
    return ArrestOut(
        id=row["id"], person_id=row["person_id"], officer_id=row["officer_id"],
        arrest_date=row["arrest_date"], narrative=row["narrative"], offense_code=row["offense_code"],
        officer=officer,
    )


def citation_out(row, officer: OfficerOut | None = None, vehicle: VehicleOut | None = None) -> CitationOut:
    return CitationOut(
        id=row["id"], person_id=row["person_id"], vehicle_id=row["vehicle_id"], officer_id=row["officer_id"],
        citation_date=row["citation_date"], violation_type=row["violation_type"], location=row["location"],
        officer=officer, vehicle=vehicle,
    )


def flock_out(row, vehicle: VehicleOut | None = None) -> FlockScanOut:
    return FlockScanOut(
        id=row["id"], vehicle_id=row["vehicle_id"], scan_timestamp=row["scan_timestamp"],
        lat=row["lat"], lng=row["lng"], hit_type=row["hit_type"], camera=row["camera"],
        vehicle=vehicle,
    )


def evidence_out(row, officer: OfficerOut | None = None) -> EvidenceOut:
    return EvidenceOut(
        id=row["id"], arrest_id=row["arrest_id"], officer_id=row["officer_id"],
        duration_seconds=row["duration_seconds"], upload_date=row["upload_date"],
        thumbnail_url=row["thumbnail_url"],
        officer=officer,
    )
