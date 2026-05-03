// Universal entity detail modal/router. Click any entity from anywhere → handled here.
// Heavily-interconnected entities (Person/Arrestee) navigate to a standalone page.
// Everything else opens an inspect modal.

window.CPDDetail = (function () {
  let modalEl = null;
  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.id = 'cpd-entity-modal';
    modalEl.style.cssText = 'position:fixed; inset:0; background:rgba(7,7,26,0.62); display:none; align-items:center; justify-content:center; z-index:10000; backdrop-filter:blur(4px); animation:cpdfade 140ms ease-out;';
    modalEl.innerHTML = `
      <style>
        @keyframes cpdfade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes cpdslide { from { opacity: 0; transform: translateY(8px) scale(0.98); } to { opacity: 1; transform: none; } }
        #cpd-entity-modal .cpd-mod {
          width: min(640px, 92vw); max-height: 86vh;
          background: var(--bg-elev); border: 1px solid var(--line); border-radius: 14px;
          overflow: hidden; display: flex; flex-direction: column;
          box-shadow: 0 24px 60px rgba(15,15,58,0.28);
          animation: cpdslide 180ms cubic-bezier(.2,.7,.2,1);
        }
        #cpd-entity-modal .cpd-head { padding: 14px 18px; border-bottom: 1px solid var(--line); display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
        #cpd-entity-modal .cpd-eyebrow { font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.85); padding: 3px 8px; border-radius: 4px; font-weight: 700; }
        #cpd-entity-modal h3 { margin: 0; font-family: var(--display); font-size: 22px; letter-spacing: -0.01em; }
        #cpd-entity-modal .cpd-close { margin-left: auto; background: none; border: none; color: var(--ink-3); cursor: pointer; font-size: 24px; line-height: 1; padding: 0 4px; }
        #cpd-entity-modal .cpd-body { padding: 18px; overflow-y: auto; flex: 1; }
        #cpd-entity-modal .cpd-row { display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px dashed var(--line); font-size: 13px; }
        #cpd-entity-modal .cpd-row:last-child { border-bottom: none; }
        #cpd-entity-modal .cpd-row .k { width: 130px; color: var(--ink-3); flex-shrink: 0; }
        #cpd-entity-modal .cpd-row .v { color: var(--ink); font-weight: 500; }
        #cpd-entity-modal .cpd-row .v a { color: var(--secondary); text-decoration: none; cursor: pointer; }
        #cpd-entity-modal .cpd-row .v a:hover { text-decoration: underline; }
        #cpd-entity-modal .cpd-section { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--line); }
        #cpd-entity-modal .cpd-section h4 { margin: 0 0 8px; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-3); }
        #cpd-entity-modal .cpd-foot { padding: 12px 18px; border-top: 1px solid var(--line); display: flex; gap: 8px; background: var(--bg-sunken); flex-shrink: 0; }
        #cpd-entity-modal .cpd-link-card { padding: 10px 12px; border: 1px solid var(--line); border-radius: 6px; margin-bottom: 6px; cursor: pointer; transition: border-color 100ms; display: flex; align-items: center; gap: 10px; font-size: 12.5px; }
        #cpd-entity-modal .cpd-link-card:hover { border-color: var(--secondary); }
        #cpd-entity-modal .cpd-link-card .ico { width: 28px; height: 28px; border-radius: 6px; display: grid; place-items: center; font-weight: 700; font-size: 11px; color: #fff; flex-shrink: 0; }
        #cpd-entity-modal .cpd-vid-frame { aspect-ratio: 16/9; background: #000; display: grid; place-items: center; color: #fff; position: relative; border-radius: 8px; overflow: hidden; margin-bottom: 12px; }
        #cpd-entity-modal .cpd-vid-frame::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 4px); }
        #cpd-entity-modal .cpd-vid-scrub { position: absolute; left: 16px; right: 16px; bottom: 16px; height: 4px; background: rgba(255,255,255,0.25); border-radius: 2px; }
        #cpd-entity-modal .cpd-vid-scrub::after { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 38%; background: var(--vc-fuchsia); border-radius: 2px; }
      </style>
      <div class="cpd-mod" onclick="event.stopPropagation()">
        <div class="cpd-head" id="cpd-head"></div>
        <div class="cpd-body" id="cpd-body"></div>
        <div class="cpd-foot" id="cpd-foot"></div>
      </div>`;
    modalEl.addEventListener('click', e => { if (e.target === modalEl) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.body.appendChild(modalEl);
    return modalEl;
  }

  function close() { if (modalEl) modalEl.style.display = 'none'; }

  function colorFor(type) {
    return ({
      Person: 'var(--vc-violet)', Officer: 'var(--vc-fuchsia)', Vehicle: 'var(--vc-sky-deep)',
      Location: '#4a7a1c', Flock: 'var(--vc-sky-deep)', Associate: 'var(--warning)',
      Arrest: 'var(--vc-fuchsia)', Citation: '#4a7a1c', Scan: 'var(--vc-sky-deep)',
      Warrant: 'var(--danger)', Evidence: 'var(--warning)'
    })[type] || 'var(--vc-violet)';
  }

  function row(k, v) { return `<div class="cpd-row"><div class="k">${k}</div><div class="v">${v ?? '—'}</div></div>`; }
  function linkCard(label, sub, type, onClick) {
    return `<div class="cpd-link-card" onclick="${onClick}">
      <span class="ico" style="background:${colorFor(type)};">${type[0]}</span>
      <div style="flex:1;"><div style="font-weight:600;">${label}</div><div style="color:var(--ink-3); font-size:11px;">${sub || ''}</div></div>
      <span style="color:var(--ink-3); font-family:var(--mono); font-size:11px;">→</span>
    </div>`;
  }

  function open(opts) {
    ensureModal().style.display = 'flex';
    document.getElementById('cpd-head').innerHTML = `
      <span class="cpd-eyebrow" style="background:${colorFor(opts.type)}">${opts.type}</span>
      <h3>${opts.title}</h3>
      <button class="cpd-close" onclick="CPDDetail.close()">×</button>`;
    document.getElementById('cpd-body').innerHTML = opts.body;
    document.getElementById('cpd-foot').innerHTML = opts.foot || `<button class="btn btn-sm" onclick="CPDDetail.close()">Close</button>`;
  }

  // ===== Entity dispatchers =====
  function showPerson(id, opts = {}) {
    // Heavily interconnected → navigate to standalone page (unless forceModal)
    if (!opts.forceModal) {
      window.location.href = `person.html?id=${id}`;
      return;
    }
    const p = CPD.persons.find(x => x.id === id);
    if (!p) return;
    open({
      type: 'Person', title: `${p.first_name} ${p.last_name}`,
      body: `
        ${row('DOB', new Date(p.dob).toLocaleDateString() + ` (age ${CPD.fmtAge(p.dob)})`)}
        ${row('Address', p.address)}
        ${row('Aliases', (p.aliases || []).join(', '))}
        ${row('Threat level', `<span class="badge ${p.threat_level >= 2 ? 'badge-warn' : 'badge-info'}">Level ${p.threat_level}</span>`)}
        ${row('Active warrants', (p.warrants || []).map(w => `<span class="badge badge-danger" style="margin-right:4px;">${w}</span>`).join('') || '<span class="badge badge-positive">None</span>')}
      `,
      foot: `
        <button class="btn btn-sm" onclick="CPDDetail.close()">Close</button>
        <button class="btn btn-primary btn-sm" style="margin-left:auto;" onclick="window.location.href='person.html?id=${id}'">Open full dossier →</button>`
    });
  }

  function showOfficer(id) {
    const o = CPD.officers.find(x => x.id === id);
    if (!o) return;
    const arrests = CPD.arrests.filter(a => a.officer_id === id);
    const citations = CPD.citations.filter(c => c.officer_id === id);
    const videos = CPD.evidenceVideos.filter(v => v.officer_id === id);
    open({
      type: 'Officer', title: `Ofc. ${o.first_name} ${o.last_name}`,
      body: `
        ${row('Badge', `<span class="mono">${o.badge_number}</span>`)}
        ${row('Unit', 'Patrol — Beat 3')}
        ${row('Status', '<span class="badge badge-positive">On duty · 14:08:32</span>')}
        ${row('Hire date', 'Jun 11, 2018')}
        <div class="cpd-section">
          <h4>30-day activity</h4>
          <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:10px;">
            <div style="background:var(--bg-sunken); padding:10px; border-radius:6px;"><div style="font-family:var(--display); font-size:24px;">${arrests.length * 4 + 3}</div><div style="font-size:11px; color:var(--ink-3);">Arrests</div></div>
            <div style="background:var(--bg-sunken); padding:10px; border-radius:6px;"><div style="font-family:var(--display); font-size:24px;">${citations.length * 3 + 6}</div><div style="font-size:11px; color:var(--ink-3);">Citations</div></div>
            <div style="background:var(--bg-sunken); padding:10px; border-radius:6px;"><div style="font-family:var(--display); font-size:24px;">${videos.length * 4 + 2}</div><div style="font-size:11px; color:var(--ink-3);">Videos</div></div>
          </div>
        </div>
        <div class="cpd-section">
          <h4>Recent arrests by this officer</h4>
          ${arrests.slice(0,3).map(a => {
            const p = CPD.persons.find(x => x.id === a.person_id);
            return linkCard(`${a.offense_code} · ${p ? p.first_name+' '+p.last_name : 'Unknown'}`, CPD.fmtDate(a.arrest_date), 'Arrest', `CPDDetail.showArrest(${a.id})`);
          }).join('') || '<div style="color:var(--ink-3); font-size:12px;">None on record.</div>'}
        </div>`
    });
  }

  function showVehicle(id) {
    const v = CPD.vehicles.find(x => x.id === id);
    if (!v) return;
    const cits = CPD.citations.filter(c => c.vehicle_id === id);
    const scans = CPD.flockScans.filter(s => s.vehicle_id === id);
    const owners = [...new Set(cits.map(c => c.person_id))].map(pid => CPD.persons.find(p => p.id === pid)).filter(Boolean);
    open({
      type: 'Vehicle', title: `${v.license_plate}`,
      body: `
        ${row('Make / Model', `${v.year} ${v.make} ${v.model}`)}
        ${row('Color', v.color)}
        ${row('VIN', `<span class="mono">${('1FTRX18' + v.id + 'JKB' + v.year).slice(0, 17)}</span>`)}
        ${row('Registration', '<span class="badge badge-warn">Expired 02/2026</span>')}
        ${row('Stolen flag', scans.some(s => s.hit_type === 'stolen') ? '<span class="badge badge-danger">⚠ Reported stolen</span>' : '<span class="badge badge-positive">Clear</span>')}
        <div class="cpd-section">
          <h4>Associated persons</h4>
          ${owners.slice(0,3).map(p => linkCard(`${p.first_name} ${p.last_name}`, `DOB ${new Date(p.dob).toLocaleDateString()}`, 'Person', `CPDDetail.showPerson(${p.id})`)).join('') || '<div style="color:var(--ink-3); font-size:12px;">None.</div>'}
        </div>
        <div class="cpd-section">
          <h4>Recent FLOCK scans (${scans.length})</h4>
          ${scans.slice(0,4).map(s => linkCard(s.camera, `${CPD.fmtDate(s.scan_timestamp)} · ${s.hit_type === 'none' ? 'no hit' : '⚠ ' + s.hit_type}`, 'Scan', `CPDDetail.showFlockScan(${s.id})`)).join('')}
        </div>`
    });
  }

  function showFlockScan(id) {
    const s = CPD.flockScans.find(x => x.id === id);
    if (!s) return;
    const v = CPD.vehicles.find(x => x.id === s.vehicle_id);
    open({
      type: 'Scan', title: `FLOCK scan #${s.id}`,
      body: `
        ${row('Camera', s.camera)}
        ${row('Timestamp', CPD.fmtDate(s.scan_timestamp))}
        ${row('Coordinates', `<span class="mono">${s.lat.toFixed(5)}, ${s.lng.toFixed(5)}</span>`)}
        ${row('Hit type', s.hit_type === 'none' ? '<span class="badge">Routine read</span>' : `<span class="badge badge-danger">⚠ ${s.hit_type.replace(/_/g,' ')}</span>`)}
        ${row('Confidence', '<span class="mono">98.2%</span>')}
        <div class="cpd-section">
          <h4>Plate scanned</h4>
          ${v ? linkCard(v.license_plate, `${v.year} ${v.make} ${v.model} · ${v.color}`, 'Vehicle', `CPDDetail.showVehicle(${v.id})`) : ''}
        </div>`
    });
  }

  function showArrest(id) {
    const a = CPD.arrests.find(x => x.id === id);
    if (!a) return;
    const p = CPD.persons.find(x => x.id === a.person_id);
    const o = CPD.officers.find(x => x.id === a.officer_id);
    const v = CPD.evidenceVideos.find(e => e.arrest_id === a.id);
    open({
      type: 'Arrest', title: `${a.offense_code} · BK-${a.id}`,
      body: `
        ${row('Date', CPD.fmtDate(a.arrest_date))}
        ${row('Source', '<span class="badge badge-danger">Mark43</span>')}
        ${row('Charge', `${a.offense_code} — ${({ '23152 VC':'DUI', '245 PC':'Assault w/ Deadly Weapon', '459 PC':'Burglary', '11350 HS':'Possession – Controlled Substance', '10-50':'Wanted Person', '10-43':'Warrant Service' })[a.offense_code] || 'Booking'}`)}
        ${row('Status', '<span class="badge badge-warn">Pending arraignment</span>')}
        <div class="cpd-section">
          <h4>Narrative</h4>
          <div style="font-size:12.5px; line-height:1.55; color:var(--ink-2);">${a.narrative}</div>
        </div>
        <div class="cpd-section">
          <h4>Linked entities</h4>
          ${p ? linkCard(`${p.first_name} ${p.last_name}`, 'Arrestee', 'Person', `CPDDetail.showPerson(${p.id})`) : ''}
          ${o ? linkCard(`Ofc. ${o.last_name}`, `Badge ${o.badge_number}`, 'Officer', `CPDDetail.showOfficer(${o.id})`) : ''}
          ${v ? linkCard(`Bodycam · ${Math.floor(v.duration_seconds/60)}m`, `EV-${v.id}`, 'Evidence', `CPDDetail.showEvidence(${v.id})`) : ''}
        </div>`
    });
  }

  function showCitation(id) {
    const c = CPD.citations.find(x => x.id === id);
    if (!c) return;
    const p = CPD.persons.find(x => x.id === c.person_id);
    const o = CPD.officers.find(x => x.id === c.officer_id);
    const v = CPD.vehicles.find(x => x.id === c.vehicle_id);
    open({
      type: 'Citation', title: `${c.violation_type} · CR-${c.id}`,
      body: `
        ${row('Date', CPD.fmtDate(c.citation_date))}
        ${row('Source', '<span class="badge badge-positive">Crossroads</span>')}
        ${row('Location', c.location)}
        ${row('Fine', '$' + (c.violation_type === 'DUI' ? '1,840' : c.violation_type === 'Reckless Driving' ? '465' : '238'))}
        ${row('Status', '<span class="badge">Issued · contestable</span>')}
        <div class="cpd-section">
          <h4>Linked entities</h4>
          ${p ? linkCard(`${p.first_name} ${p.last_name}`, 'Driver', 'Person', `CPDDetail.showPerson(${p.id})`) : ''}
          ${v ? linkCard(v.license_plate, `${v.year} ${v.make} ${v.model}`, 'Vehicle', `CPDDetail.showVehicle(${v.id})`) : ''}
          ${o ? linkCard(`Ofc. ${o.last_name}`, `Badge ${o.badge_number}`, 'Officer', `CPDDetail.showOfficer(${o.id})`) : ''}
        </div>`
    });
  }

  function showWarrant(personId, warrantText) {
    const p = CPD.persons.find(x => x.id === personId);
    open({
      type: 'Warrant', title: warrantText || 'Active warrant',
      body: `
        ${row('Warrant #', `<span class="mono">WARRANT-2026-0${418 + personId}</span>`)}
        ${row('Filed', '04/12/26')}
        ${row('Issuing court', 'Contra Costa Superior · Dept 17')}
        ${row('Issuing judge', 'Hon. R. Mendez')}
        ${row('Bail', '$25,000')}
        ${row('Status', '<span class="badge badge-danger">⚠ Active · arrestable</span>')}
        <div class="cpd-section">
          <h4>Subject</h4>
          ${p ? linkCard(`${p.first_name} ${p.last_name}`, `DOB ${new Date(p.dob).toLocaleDateString()}`, 'Person', `CPDDetail.showPerson(${p.id})`) : ''}
        </div>`
    });
  }

  function showEvidence(id) {
    const v = CPD.evidenceVideos.find(x => x.id === id);
    if (!v) return;
    const a = CPD.arrests.find(x => x.id === v.arrest_id);
    const o = CPD.officers.find(x => x.id === v.officer_id);
    open({
      type: 'Evidence', title: `Bodycam · EV-${v.id}`,
      body: `
        <div class="cpd-vid-frame">
          <div style="text-align:center; opacity:0.75;">
            <div style="font-family:var(--mono); font-size:10px; letter-spacing:0.2em; margin-bottom:6px;">▶ EVIDENCE.COM · STREAMING</div>
            <div style="font-family:var(--display); font-size:20px;">EV-${v.id}</div>
          </div>
          <div class="cpd-vid-scrub"></div>
        </div>
        ${row('Duration', `${Math.floor(v.duration_seconds/60)}m ${v.duration_seconds%60}s`)}
        ${row('Uploaded', CPD.fmtDate(v.upload_date))}
        ${row('Chain of custody', '<span class="badge badge-positive">Verified · 4 transfers</span>')}
        ${row('Hash', '<span class="mono">SHA-256 · 7f3a…b822</span>')}
        <div class="cpd-section">
          <h4>Linked entities</h4>
          ${a ? linkCard(`Arrest ${a.offense_code}`, `BK-${a.id}`, 'Arrest', `CPDDetail.showArrest(${a.id})`) : ''}
          ${o ? linkCard(`Ofc. ${o.last_name}`, `Badge ${o.badge_number}`, 'Officer', `CPDDetail.showOfficer(${o.id})`) : ''}
        </div>`
    });
  }

  function showLocation(label) {
    const cits = CPD.citations.filter(c => c.location === label);
    const scans = CPD.flockScans.filter(s => s.camera === label);
    open({
      type: 'Location', title: label,
      body: `
        ${row('Beat', 'Downtown · 3')}
        ${row('Type', cits.length ? 'Surface street' : 'FLOCK camera site')}
        ${row('30d incidents', `${cits.length} citations · ${scans.length} scans`)}
        <div class="cpd-section">
          <h4>Recent activity</h4>
          ${cits.slice(0,3).map(c => linkCard(`${c.violation_type}`, CPD.fmtDate(c.citation_date), 'Citation', `CPDDetail.showCitation(${c.id})`)).join('')}
          ${scans.slice(0,3).map(s => linkCard(s.camera, CPD.fmtDate(s.scan_timestamp), 'Scan', `CPDDetail.showFlockScan(${s.id})`)).join('')}
        </div>`
    });
  }

  // Dispatcher used by the graph and other callers. Type strings are inclusive.
  function dispatch(typeOrEntity, id, extra) {
    const t = typeOrEntity.toLowerCase();
    if (t === 'person' || t === 'arrestee' || t === 'subject') return showPerson(id);
    if (t === 'associate') return showPerson(id);
    if (t === 'officer') return showOfficer(id);
    if (t === 'vehicle') return showVehicle(id);
    if (t === 'flock' || t === 'scan') return showFlockScan(id);
    if (t === 'arrest') return showArrest(id);
    if (t === 'citation') return showCitation(id);
    if (t === 'warrant') return showWarrant(id, extra);
    if (t === 'evidence') return showEvidence(id);
    if (t === 'location') return showLocation(extra || id);
  }

  return { open, close, dispatch,
    showPerson, showOfficer, showVehicle, showFlockScan,
    showArrest, showCitation, showWarrant, showEvidence, showLocation };
})();
