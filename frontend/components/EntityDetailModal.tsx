'use client';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { fmtDate } from "@/lib/format";

type EntityType = "Person" | "Officer" | "Vehicle" | "Flock" | "Arrest" | "Citation" | "Warrant" | "Evidence" | "Location";

interface ModalState {
  type: EntityType;
  id?: number | string;
  // Loose data shape — modal accepts any 360 response or raw record.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  extra?: any;
}

interface ModalCtx {
  show: (s: ModalState) => void;
  showPerson: (id: number, opts?: { forceModal?: boolean }) => void;
  showOfficer: (id: number) => void;
  showVehicle: (id: number, opts?: { forceModal?: boolean }) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  showFlockScan: (scan: any) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  showArrest: (arrest: any) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  showCitation: (citation: any) => void;
  showWarrant: (personId: number, text: string) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  showEvidence: (evidence: any) => void;
  showLocation: (label: string) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dispatch: (typeOrEntity: string, id?: number | string, extra?: any) => void;
  close: () => void;
}

const Ctx = createContext<ModalCtx | null>(null);

export function EntityModalProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<ModalState | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setState(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const close = useCallback(() => setState(null), []);
  const show = useCallback((s: ModalState) => setState(s), []);

  const ctx: ModalCtx = {
    show,
    showPerson: (id, opts) => {
      if (opts?.forceModal) {
        api.person360(id).then((data) => setState({ type: "Person", id, data }));
      } else {
        router.push(`/person/${id}`);
      }
    },
    showOfficer: (id) => {
      api.officer360(id).then((data) => setState({ type: "Officer", id, data }));
    },
    showVehicle: (id, opts) => {
      if (opts?.forceModal) {
        api.vehicle360(id).then((data) => setState({ type: "Vehicle", id, data }));
      } else {
        router.push(`/vehicle/${id}`);
      }
    },
    showFlockScan: (scan) => setState({ type: "Flock", data: scan }),
    showArrest: (arrest) => setState({ type: "Arrest", data: arrest }),
    showCitation: (citation) => setState({ type: "Citation", data: citation }),
    showWarrant: (personId, text) => setState({ type: "Warrant", id: personId, extra: text }),
    showEvidence: (evidence) => setState({ type: "Evidence", data: evidence }),
    showLocation: (label) => setState({ type: "Location", extra: label }),
    dispatch: (typeOrEntity, id, extra) => {
      const t = String(typeOrEntity).toLowerCase();
      if (t.includes("person") && typeof id === "number") ctx.showPerson(id);
      else if (t.includes("vehicle") && typeof id === "number") ctx.showVehicle(id);
      else if (t.includes("officer") && typeof id === "number") ctx.showOfficer(id);
      else if (t.includes("flock")) ctx.showFlockScan({ id, label: extra });
      else if (t.includes("location")) ctx.showLocation(String(extra ?? id));
      else if (t.includes("associate") && typeof id === "number") ctx.showPerson(id);
      else setState({ type: "Person", id: id as number, extra });
    },
    close,
  };

  return (
    <Ctx.Provider value={ctx}>
      {children}
      {state && <Modal state={state} onClose={close} />}
    </Ctx.Provider>
  );
}

export function useEntityModal(): ModalCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useEntityModal must be used inside EntityModalProvider");
  return c;
}

function Modal({ state, onClose }: { state: ModalState; onClose: () => void }) {
  const title = (() => {
    if (state.type === "Officer" && state.data?.officer) {
      const o = state.data.officer;
      return `Ofc. ${o.first_name} ${o.last_name} (${o.badge_number})`;
    }
    if (state.type === "Vehicle" && state.data?.vehicle) {
      const v = state.data.vehicle;
      return `${v.license_plate} — ${v.year} ${v.make} ${v.model}`;
    }
    if (state.type === "Flock" && state.data) {
      return `FLOCK ${state.data.camera ?? ""}`;
    }
    if (state.type === "Arrest" && state.data) {
      return `Arrest — ${state.data.offense_code}`;
    }
    if (state.type === "Citation" && state.data) {
      return `Citation — ${state.data.violation_type}`;
    }
    if (state.type === "Warrant") return `Warrant`;
    if (state.type === "Evidence") return `Bodycam Evidence`;
    if (state.type === "Location") return String(state.extra ?? "Location");
    if (state.type === "Person" && state.data?.person) {
      const p = state.data.person;
      return `${p.first_name} ${p.last_name}`;
    }
    return state.type;
  })();

  return (
    <>
      <div onClick={onClose} style={{
        position:'fixed', inset:0, background:'rgba(15,15,58,0.55)', backdropFilter:'blur(2px)',
        zIndex:1000, animation:'cpd-modal-fade 160ms ease-out',
      }} />
      <div role="dialog" aria-modal="true" style={{
        position:'fixed', top:'50%', left:'50%', transform:'translate(-50%, -50%)',
        width:'min(640px, 92vw)', maxHeight:'82vh', overflow:'auto',
        background:'var(--bg-elev)', color:'var(--ink)',
        border:'1px solid var(--line)', borderRadius:'var(--radius-lg)',
        zIndex:1001, animation:'cpd-modal-slide 200ms ease-out',
      }}>
        <div style={{padding:'14px 18px', borderBottom:'1px solid var(--line)', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <div>
            <span className="badge" style={{marginRight:8}}>{state.type}</span>
            <strong style={{fontFamily:'var(--display)'}}>{title}</strong>
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-sm" aria-label="Close">×</button>
        </div>
        <div style={{padding:18, fontSize:13, lineHeight:1.6}}>
          <ModalBody state={state} />
        </div>
        <div style={{padding:'12px 18px', borderTop:'1px solid var(--line)', display:'flex', justifyContent:'flex-end', gap:8}}>
          <button onClick={onClose} className="btn btn-sm">Close</button>
        </div>
      </div>
      <style jsx global>{`
        @keyframes cpd-modal-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes cpd-modal-slide { from { opacity: 0; transform: translate(-50%, -45%); } to { opacity: 1; transform: translate(-50%, -50%); } }
      `}</style>
    </>
  );
}

function ModalBody({ state }: { state: ModalState }) {
  if (state.type === "Officer" && state.data) {
    const d = state.data;
    return (
      <div>
        <div>Recent arrests: {d.recent_arrests?.length ?? 0}</div>
        <div>Citations: {d.citations?.length ?? 0}</div>
        <div>Bodycam videos: {d.evidence_videos?.length ?? 0}</div>
        <div>Peer co-responders: {d.peer_co_responders?.length ?? 0}</div>
      </div>
    );
  }
  if (state.type === "Vehicle" && state.data) {
    const d = state.data;
    return (
      <div>
        <div>Citations: {d.citations?.length ?? 0}</div>
        <div>FLOCK scans: {d.flock_scans?.length ?? 0}</div>
        <div>Persons cited: {d.persons?.length ?? 0}</div>
        <div>Stolen flag: {d.stolen_flag ? "YES" : "no"}</div>
      </div>
    );
  }
  if (state.type === "Flock" && state.data) {
    const s = state.data;
    return (
      <div>
        <div>Camera: {s.camera ?? "—"}</div>
        <div>Hit type: <span className="badge badge-info">{s.hit_type}</span></div>
        <div>Lat/Lng: {s.lat?.toFixed?.(4)}, {s.lng?.toFixed?.(4)}</div>
        {s.scan_timestamp && <div>Time: {fmtDate(s.scan_timestamp)}</div>}
      </div>
    );
  }
  if (state.type === "Arrest" && state.data) {
    return (
      <div>
        <div><strong>Offense:</strong> {state.data.offense_code}</div>
        <div style={{marginTop:8}}><strong>Narrative:</strong></div>
        <p style={{marginTop:4}}>{state.data.narrative}</p>
        {state.data.arrest_date && <div style={{color:'var(--ink-3)', fontSize:11}}>{fmtDate(state.data.arrest_date)}</div>}
      </div>
    );
  }
  if (state.type === "Citation" && state.data) {
    return (
      <div>
        <div><strong>Violation:</strong> {state.data.violation_type}</div>
        <div><strong>Location:</strong> {state.data.location}</div>
        {state.data.citation_date && <div style={{color:'var(--ink-3)', fontSize:11}}>{fmtDate(state.data.citation_date)}</div>}
      </div>
    );
  }
  if (state.type === "Warrant") {
    return <div className="badge badge-danger" style={{padding:'8px 12px'}}>{state.extra}</div>;
  }
  if (state.type === "Evidence" && state.data) {
    return (
      <div>
        <div>Duration: {Math.round((state.data.duration_seconds ?? 0) / 60)} min</div>
        <div>Uploaded: {state.data.upload_date && fmtDate(state.data.upload_date)}</div>
        <div style={{marginTop:8, color:'var(--ink-3)'}}>(Video preview not wired in POC)</div>
      </div>
    );
  }
  if (state.type === "Location") {
    return <div>{String(state.extra)}</div>;
  }
  if (state.type === "Person" && state.data) {
    const p = state.data.person;
    return (
      <div>
        <div><strong>{p.first_name} {p.last_name}</strong></div>
        <div>DOB: {p.dob}</div>
        <div>Address: {p.address}</div>
        {p.warrants?.length > 0 && <div>Warrants: {p.warrants.join("; ")}</div>}
      </div>
    );
  }
  return <div style={{color:'var(--ink-3)'}}>(no detail)</div>;
}
