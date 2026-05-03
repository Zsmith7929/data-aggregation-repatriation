'use client';
import { useEffect, useState } from "react";

type Theme = "institutional" | "midnight" | "field" | "concord-dark";
type Density = "comfortable" | "compact";
type NodeStyle = "card" | "circle" | "pill";

interface TweaksState {
  theme: Theme;
  density: Density;
  graphNodeStyle: NodeStyle;
}

const DEFAULT_STATE: TweaksState = {
  theme: "institutional",
  density: "comfortable",
  graphNodeStyle: "card",
};

const STORAGE_KEY = "cpd_tweaks";

function loadInitial(): TweaksState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

function applyToDom(s: TweaksState) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", s.theme);
  document.documentElement.setAttribute("data-density", s.density);
  document.documentElement.setAttribute("data-node-style", s.graphNodeStyle);
}

export default function TweaksPanel() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<TweaksState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage and apply to DOM
  useEffect(() => {
    const initial = loadInitial();
    setState(initial);
    applyToDom(initial);
    setHydrated(true);
  }, []);

  // Persist + dispatch when state changes (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
    applyToDom(state);
    window.dispatchEvent(new CustomEvent("cpd-tweaks", { detail: state }));
  }, [state, hydrated]);

  const update = <K extends keyof TweaksState>(key: K, value: TweaksState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open tweaks panel"
        title="Tweaks"
        style={{
          position: "fixed", bottom: 16, right: 16, zIndex: 900,
          width: 40, height: 40, borderRadius: 999,
          background: "var(--bg-elev, #1a1a4d)", color: "var(--ink, #fff)",
          border: "1px solid var(--line, rgba(255,255,255,0.15))",
          cursor: "pointer", fontSize: 18, lineHeight: 1,
          boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
        }}
      >
        ⚙
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Tweaks panel"
          style={{
            position: "fixed", bottom: 64, right: 16, zIndex: 901,
            width: 280, padding: 16,
            background: "var(--bg-elev, #1a1a4d)", color: "var(--ink, #fff)",
            border: "1px solid var(--line, rgba(255,255,255,0.15))",
            borderRadius: "var(--radius-lg, 10px)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            fontSize: 13,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <strong>Tweaks</strong>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close tweaks"
              style={{ background: "transparent", border: "none", color: "inherit", fontSize: 18, cursor: "pointer" }}
            >
              ×
            </button>
          </div>

          <label style={{ display: "block", marginBottom: 10 }}>
            <div style={{ marginBottom: 4, opacity: 0.75, fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5 }}>Theme</div>
            <select
              value={state.theme}
              onChange={(e) => update("theme", e.target.value as Theme)}
              style={{ width: "100%", padding: "6px 8px", background: "rgba(255,255,255,0.05)", color: "inherit", border: "1px solid var(--line, rgba(255,255,255,0.15))", borderRadius: 6 }}
            >
              <option value="institutional">Institutional</option>
              <option value="midnight">Midnight</option>
              <option value="field">Field</option>
              <option value="concord-dark">Concord Dark</option>
            </select>
          </label>

          <label style={{ display: "block", marginBottom: 10 }}>
            <div style={{ marginBottom: 4, opacity: 0.75, fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5 }}>Density</div>
            <select
              value={state.density}
              onChange={(e) => update("density", e.target.value as Density)}
              style={{ width: "100%", padding: "6px 8px", background: "rgba(255,255,255,0.05)", color: "inherit", border: "1px solid var(--line, rgba(255,255,255,0.15))", borderRadius: 6 }}
            >
              <option value="comfortable">Comfortable</option>
              <option value="compact">Compact</option>
            </select>
          </label>

          <label style={{ display: "block" }}>
            <div style={{ marginBottom: 4, opacity: 0.75, fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5 }}>Graph node style</div>
            <select
              value={state.graphNodeStyle}
              onChange={(e) => update("graphNodeStyle", e.target.value as NodeStyle)}
              style={{ width: "100%", padding: "6px 8px", background: "rgba(255,255,255,0.05)", color: "inherit", border: "1px solid var(--line, rgba(255,255,255,0.15))", borderRadius: 6 }}
            >
              <option value="card">Card</option>
              <option value="circle">Circle</option>
              <option value="pill">Pill</option>
            </select>
          </label>
        </div>
      )}
    </>
  );
}
