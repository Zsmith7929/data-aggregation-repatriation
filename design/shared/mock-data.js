// Concord PD mock data — schema mirrors uploads/seed_data.py (Officers, Persons, Vehicles,
// Mark43_Arrests, Crossroads_Citations, FLOCK_Scans, Evidence_Video_Metadata)
// Endpoint shapes mirror uploads/main.py (/api/search, /api/person/:id/360,
// /api/analytics/officer-activity, /api/graph/person/:id)

window.CPD = (function () {
  const officers = [
    { id: 1, first_name: "Marcus", last_name: "Reyes", badge_number: "412-088" },
    { id: 2, first_name: "Dana", last_name: "Okafor", badge_number: "318-221" },
    { id: 3, first_name: "Tomás", last_name: "Iverson", badge_number: "509-104" },
    { id: 4, first_name: "Priya", last_name: "Shah", badge_number: "287-365" },
    { id: 5, first_name: "Connor", last_name: "Whitfield", badge_number: "611-290" },
    { id: 6, first_name: "Aisha", last_name: "Tran", badge_number: "402-118" },
    { id: 7, first_name: "Jermaine", last_name: "Lopes", badge_number: "555-902" },
    { id: 8, first_name: "Hannah", last_name: "Boudreau", badge_number: "208-447" },
    { id: 9, first_name: "Rafael", last_name: "Kovac", badge_number: "739-051" },
    { id: 10, first_name: "Naomi", last_name: "Pell", badge_number: "163-820" },
    { id: 11, first_name: "Wyatt", last_name: "Cho", badge_number: "877-313" },
    { id: 12, first_name: "Imani", last_name: "Burke", badge_number: "344-661" },
  ];

  const persons = [
    { id: 101, first_name: "Damian", last_name: "Hollander", dob: "1986-04-19", address: "1471 Galindo St, Concord, CA 94520", warrants: ["Failure to Appear — DUI", "Felony Petty Theft"], aliases: ["D. Hollins"], threat_level: 3 },
    { id: 102, first_name: "Roselyn", last_name: "Marquez", dob: "1992-11-02", address: "2210 Monument Blvd #14, Concord, CA 94520", warrants: [], aliases: ["Rose M."], threat_level: 1 },
    { id: 103, first_name: "Theo", last_name: "Bingham", dob: "1979-07-30", address: "987 Clayton Rd, Concord, CA 94521", warrants: ["Domestic Violence — 273.5 PC"], threat_level: 2 },
    { id: 104, first_name: "Marisol", last_name: "Vega", dob: "1995-02-14", address: "44 Salvio St, Concord, CA 94520", warrants: [], threat_level: 1 },
    { id: 105, first_name: "Aldo", last_name: "Petrov", dob: "1971-09-08", address: "718 Treat Blvd, Concord, CA 94518", warrants: [], threat_level: 1 },
    { id: 106, first_name: "Justine", last_name: "Park", dob: "1988-12-21", address: "330 Willow Pass Rd, Concord, CA 94520", warrants: [], threat_level: 1 },
    { id: 107, first_name: "Kenji", last_name: "Aldana", dob: "1990-06-04", address: "1290 Detroit Ave, Concord, CA 94518", warrants: [], threat_level: 1 },
    { id: 108, first_name: "Sergei", last_name: "Holm", dob: "1984-01-17", address: "55 Bailey Rd, Concord, CA 94521", warrants: ["Outstanding — Burglary"], threat_level: 2 },
  ];

  const vehicles = [
    { id: 201, license_plate: "8KZX449", make: "Chevrolet", model: "Tahoe", year: 2014, color: "Black" },
    { id: 202, license_plate: "6MRA017", make: "Toyota", model: "Camry", year: 2019, color: "Silver" },
    { id: 203, license_plate: "9JLE221", make: "Honda", model: "Civic", year: 2008, color: "White" },
    { id: 204, license_plate: "4BNW338", make: "Ford", model: "F-150", year: 2021, color: "Red" },
    { id: 205, license_plate: "7CTR902", make: "Nissan", model: "Altima", year: 2016, color: "Gray" },
    { id: 206, license_plate: "5PQK148", make: "Dodge", model: "Charger", year: 2020, color: "Blue" },
    { id: 207, license_plate: "3VMD710", make: "Subaru", model: "Outback", year: 2017, color: "Green" },
  ];

  const concordCenter = { lat: 37.9779, lng: -122.0311 };

  function ago(d, h = 0, m = 0) {
    const t = new Date("2026-04-30T18:00:00-07:00");
    t.setDate(t.getDate() - d);
    t.setHours(t.getHours() - h);
    t.setMinutes(t.getMinutes() - m);
    return t.toISOString();
  }

  const arrests = [
    { id: 5001, person_id: 101, officer_id: 1, arrest_date: ago(2, 4), narrative: "Subject observed driving westbound on Concord Ave at high rate of speed. Vehicle stop conducted. Strong odor of alcoholic beverage. FSTs administered. Subject arrested without incident.", offense_code: "23152 VC" },
    { id: 5002, person_id: 101, officer_id: 3, arrest_date: ago(48, 0), narrative: "Per BOLO, subject located at 7-Eleven, Monument Blvd. Subject confirmed via warrant check. Taken into custody.", offense_code: "10-50" },
    { id: 5003, person_id: 103, officer_id: 2, arrest_date: ago(11, 6), narrative: "Domestic disturbance call. Subject contacted at residence. Visible injuries to RP. Subject placed under arrest.", offense_code: "245 PC" },
    { id: 5004, person_id: 108, officer_id: 5, arrest_date: ago(18, 9), narrative: "Subject located inside a vehicle parked behind a closed business. Tools consistent with auto burglary present. Arrested.", offense_code: "459 PC" },
    { id: 5005, person_id: 105, officer_id: 7, arrest_date: ago(63, 0), narrative: "Subject involved in shoplifting at Sunvalley Mall. Loss prevention contacted PD. Subject cooperative.", offense_code: "10-50" },
    { id: 5006, person_id: 101, officer_id: 1, arrest_date: ago(95, 0), narrative: "Subject observed loitering near closed business. Stop conducted. Methamphetamine recovered.", offense_code: "11350 HS" },
    { id: 5007, person_id: 107, officer_id: 4, arrest_date: ago(5, 11), narrative: "Outstanding warrant served at residence. Subject compliant.", offense_code: "10-43" },
    { id: 5008, person_id: 102, officer_id: 6, arrest_date: ago(140, 0), narrative: "Subject located driving stolen vehicle on Clayton Rd.", offense_code: "10-50" },
  ];

  const citations = [
    { id: 6001, person_id: 101, vehicle_id: 201, officer_id: 1, citation_date: ago(2, 4, 18), violation_type: "DUI", location: "Concord Ave & Galindo St" },
    { id: 6002, person_id: 102, vehicle_id: 202, officer_id: 2, citation_date: ago(0, 9), violation_type: "Speeding", location: "Treat Blvd & Oak Grove Rd" },
    { id: 6003, person_id: 104, vehicle_id: 203, officer_id: 3, citation_date: ago(1, 16), violation_type: "Running Red Light", location: "Clayton Rd & Ygnacio Valley Rd" },
    { id: 6004, person_id: 101, vehicle_id: 201, officer_id: 4, citation_date: ago(20, 0), violation_type: "Expired Registration", location: "Monument Blvd & Detroit Ave" },
    { id: 6005, person_id: 103, vehicle_id: 204, officer_id: 5, citation_date: ago(31, 0), violation_type: "Reckless Driving", location: "Willow Pass Rd & Port Chicago Hwy" },
    { id: 6006, person_id: 105, vehicle_id: 205, officer_id: 1, citation_date: ago(58, 0), violation_type: "No Insurance", location: "Salvio St & Mt Diablo St" },
    { id: 6007, person_id: 106, vehicle_id: 206, officer_id: 7, citation_date: ago(0, 2), violation_type: "Speeding", location: "Concord Blvd & Bailey Rd" },
    { id: 6008, person_id: 101, vehicle_id: 207, officer_id: 6, citation_date: ago(72, 0), violation_type: "DUI", location: "Galindo St & Clayton Rd" },
    { id: 6009, person_id: 108, vehicle_id: 201, officer_id: 2, citation_date: ago(40, 0), violation_type: "Expired Registration", location: "Bailey Rd & West St" },
    { id: 6010, person_id: 107, vehicle_id: 203, officer_id: 8, citation_date: ago(0, 5), violation_type: "Running Red Light", location: "Detroit Ave & Concord Ave" },
    { id: 6011, person_id: 102, vehicle_id: 202, officer_id: 9, citation_date: ago(4, 0), violation_type: "Speeding", location: "Ygnacio Valley Rd & Cowell Rd" },
    { id: 6012, person_id: 104, vehicle_id: 205, officer_id: 11, citation_date: ago(13, 7), violation_type: "Reckless Driving", location: "Willow Pass & Sun Valley" },
  ];

  const flockScans = [
    { id: 7001, vehicle_id: 201, scan_timestamp: ago(2, 4, 22), lat: 37.9755, lng: -122.0322, hit_type: "warrant", camera: "FLOCK-CON-04 Galindo S/B" },
    { id: 7002, vehicle_id: 201, scan_timestamp: ago(20, 0, 15), lat: 37.9684, lng: -121.9999, hit_type: "none", camera: "FLOCK-CON-12 Monument E/B" },
    { id: 7003, vehicle_id: 204, scan_timestamp: ago(0, 1), lat: 37.9899, lng: -122.0211, hit_type: "stolen", camera: "FLOCK-CON-07 Willow Pass W/B" },
    { id: 7004, vehicle_id: 207, scan_timestamp: ago(0, 0, 38), lat: 37.9620, lng: -122.0489, hit_type: "suspended_license", camera: "FLOCK-CON-19 Treat W/B" },
    { id: 7005, vehicle_id: 202, scan_timestamp: ago(0, 0, 12), lat: 37.9501, lng: -122.0560, hit_type: "none", camera: "FLOCK-CON-21 Oak Grove" },
    { id: 7006, vehicle_id: 206, scan_timestamp: ago(0, 0, 4), lat: 38.0050, lng: -122.0103, hit_type: "warrant", camera: "FLOCK-CON-02 Bailey N/B" },
    { id: 7007, vehicle_id: 205, scan_timestamp: ago(0, 3), lat: 37.9712, lng: -122.0410, hit_type: "none", camera: "FLOCK-CON-15 Salvio E/B" },
    { id: 7008, vehicle_id: 203, scan_timestamp: ago(0, 5, 30), lat: 37.9821, lng: -121.9888, hit_type: "none", camera: "FLOCK-CON-08 Clayton E/B" },
    { id: 7009, vehicle_id: 201, scan_timestamp: ago(72, 0, 9), lat: 37.9755, lng: -122.0322, hit_type: "warrant", camera: "FLOCK-CON-04 Galindo S/B" },
    { id: 7010, vehicle_id: 204, scan_timestamp: ago(0, 0, 28), lat: 37.9978, lng: -122.0388, hit_type: "stolen", camera: "FLOCK-CON-11 Concord N/B" },
    { id: 7011, vehicle_id: 206, scan_timestamp: ago(0, 0, 2), lat: 37.9788, lng: -122.0299, hit_type: "warrant", camera: "FLOCK-CON-01 Galindo N/B" },
  ];

  const evidenceVideos = [
    { id: 8001, arrest_id: 5001, officer_id: 1, duration_seconds: 1844, upload_date: ago(2, 0), thumbnail_url: "bodycam_01" },
    { id: 8002, arrest_id: 5002, officer_id: 3, duration_seconds: 612,  upload_date: ago(48, 0), thumbnail_url: "bodycam_02" },
    { id: 8003, arrest_id: 5003, officer_id: 2, duration_seconds: 2188, upload_date: ago(11, 4), thumbnail_url: "bodycam_03" },
    { id: 8004, arrest_id: 5004, officer_id: 5, duration_seconds: 901,  upload_date: ago(18, 7), thumbnail_url: "bodycam_04" },
    { id: 8005, arrest_id: 5006, officer_id: 1, duration_seconds: 478,  upload_date: ago(95, 0), thumbnail_url: "bodycam_05" },
    { id: 8006, arrest_id: 5007, officer_id: 4, duration_seconds: 1320, upload_date: ago(5, 9),  thumbnail_url: "bodycam_06" },
  ];

  function search(q) {
    if (!q) return [];
    const needle = q.toLowerCase();
    const out = [];
    persons.forEach(p => {
      if (`${p.first_name} ${p.last_name}`.toLowerCase().includes(needle)) {
        out.push({ type: "person", id: p.id, name: `${p.first_name} ${p.last_name}`, dob: p.dob, warrants: p.warrants?.length || 0 });
      }
    });
    vehicles.forEach(v => {
      if (`${v.license_plate} ${v.make} ${v.model}`.toLowerCase().includes(needle)) {
        out.push({ type: "vehicle", id: v.id, license_plate: v.license_plate, details: `${v.year} ${v.make} ${v.model}`, color: v.color });
      }
    });
    citations.forEach(c => {
      if (`${c.violation_type} ${c.location}`.toLowerCase().includes(needle)) {
        out.push({ type: "citation", id: c.id, violation_type: c.violation_type, location: c.location, date: c.citation_date });
      }
    });
    arrests.forEach(a => {
      if (`${a.narrative} ${a.offense_code}`.toLowerCase().includes(needle)) {
        out.push({ type: "arrest", id: a.id, offense_code: a.offense_code, narrative: a.narrative, date: a.arrest_date });
      }
    });
    return out;
  }

  function person360(personId) {
    const person = persons.find(p => p.id === personId);
    if (!person) return null;
    const events = [];
    arrests.filter(a => a.person_id === personId).forEach(a => {
      events.push({ event_type: "arrest", timestamp: a.arrest_date, ...a, officer: officers.find(o => o.id === a.officer_id) });
    });
    citations.filter(c => c.person_id === personId).forEach(c => {
      events.push({ event_type: "citation", timestamp: c.citation_date, ...c, officer: officers.find(o => o.id === c.officer_id), vehicle: vehicles.find(v => v.id === c.vehicle_id) });
    });
    const personVehicleIds = new Set(citations.filter(c => c.person_id === personId).map(c => c.vehicle_id));
    flockScans.filter(s => personVehicleIds.has(s.vehicle_id)).forEach(s => {
      events.push({ event_type: "flock_scan", timestamp: s.scan_timestamp, ...s, vehicle: vehicles.find(v => v.id === s.vehicle_id) });
    });
    const personArrestIds = new Set(arrests.filter(a => a.person_id === personId).map(a => a.id));
    evidenceVideos.filter(e => personArrestIds.has(e.arrest_id)).forEach(e => {
      events.push({ event_type: "evidence_video", timestamp: e.upload_date, ...e, officer: officers.find(o => o.id === e.officer_id) });
    });
    events.sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
    return { person, timeline: events };
  }

  function officerActivity() {
    return officers.map(o => {
      const a = arrests.filter(x => x.officer_id === o.id).length;
      const c = citations.filter(x => x.officer_id === o.id).length;
      const v = evidenceVideos.filter(x => x.officer_id === o.id).length;
      const arrestsL30 = a * 4 + (o.id % 7) + 3;
      const citationsL30 = c * 3 + (o.id % 9) + 6;
      const videos = v * 4 + (o.id % 5) + 2;
      const compliance = Math.min(100, Math.round((videos / Math.max(1, arrestsL30)) * 100));
      return { ...o, arrests: arrestsL30, citations: citationsL30, videos, compliance };
    }).sort((a, b) => (b.arrests + b.citations) - (a.arrests + a.citations));
  }

  function personGraph(personId) {
    const person = persons.find(p => p.id === personId);
    if (!person) return { nodes: [], edges: [] };
    const nodes = [];
    const edges = [];
    const personNodeId = `person_${person.id}`;
    nodes.push({ id: personNodeId, label: `${person.first_name} ${person.last_name}`, type: "Person", primary: true });

    const seenV = new Set(), seenLoc = new Set();
    citations.filter(c => c.person_id === personId).forEach(c => {
      const v = vehicles.find(x => x.id === c.vehicle_id);
      const vId = `vehicle_${v.id}`;
      if (!seenV.has(vId)) {
        nodes.push({ id: vId, label: v.license_plate, sublabel: `${v.make} ${v.model}`, type: "Vehicle" });
        seenV.add(vId);
      }
      edges.push({ source: personNodeId, target: vId, label: "cited in" });
      const locId = `location_${c.location.replace(/\W+/g, "_")}`;
      if (!seenLoc.has(locId)) {
        nodes.push({ id: locId, label: c.location, type: "Location" });
        seenLoc.add(locId);
      }
      edges.push({ source: personNodeId, target: locId, label: "cited at" });
    });

    const seenO = new Set();
    arrests.filter(a => a.person_id === personId).forEach(a => {
      const o = officers.find(x => x.id === a.officer_id);
      const oId = `officer_${o.id}`;
      if (!seenO.has(oId)) {
        nodes.push({ id: oId, label: `Ofc. ${o.last_name}`, sublabel: o.badge_number, type: "Officer" });
        seenO.add(oId);
      }
      edges.push({ source: personNodeId, target: oId, label: "arrested by" });
    });
    citations.filter(c => c.person_id === personId).forEach(c => {
      const o = officers.find(x => x.id === c.officer_id);
      const oId = `officer_${o.id}`;
      if (!seenO.has(oId)) {
        nodes.push({ id: oId, label: `Ofc. ${o.last_name}`, sublabel: o.badge_number, type: "Officer" });
        seenO.add(oId);
      }
      edges.push({ source: personNodeId, target: oId, label: "cited by" });
    });

    const personArrestTimes = arrests.filter(a => a.person_id === personId).map(a => a.arrest_date.slice(0, 10));
    arrests.filter(a => a.person_id !== personId && personArrestTimes.includes(a.arrest_date.slice(0, 10))).slice(0, 4).forEach(a => {
      const p = persons.find(x => x.id === a.person_id);
      if (!p) return;
      const aId = `assoc_${p.id}`;
      nodes.push({ id: aId, label: `${p.first_name} ${p.last_name}`, sublabel: "Associate", type: "Associate" });
      edges.push({ source: personNodeId, target: aId, label: "co-arrested" });
    });

    const personVehicleIds = new Set(citations.filter(c => c.person_id === personId).map(c => c.vehicle_id));
    flockScans.filter(s => personVehicleIds.has(s.vehicle_id)).slice(0, 6).forEach(s => {
      const sId = `flock_${s.id}`;
      nodes.push({ id: sId, label: s.camera, sublabel: s.hit_type, type: "Flock" });
      edges.push({ source: `vehicle_${s.vehicle_id}`, target: sId, label: "scanned" });
    });

    return { nodes, edges, person };
  }

  function fmtTime(iso) {
    const d = new Date(iso);
    const now = new Date("2026-04-30T18:00:00-07:00");
    const diff = (now - d) / 1000;
    if (diff < 60) return `${Math.round(diff)}s ago`;
    if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.round(diff / 3600)}h ago`;
    if (diff < 86400 * 30) return `${Math.round(diff / 86400)}d ago`;
    return d.toLocaleDateString();
  }
  function fmtDate(iso) {
    return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
  }
  function fmtAge(dob) {
    const d = new Date(dob);
    const now = new Date("2026-04-30");
    return Math.floor((now - d) / (365.25 * 24 * 3600 * 1000));
  }

  return {
    officers, persons, vehicles, arrests, citations, flockScans, evidenceVideos,
    concordCenter,
    search, person360, officerActivity, personGraph,
    fmtTime, fmtDate, fmtAge,
  };
})();
