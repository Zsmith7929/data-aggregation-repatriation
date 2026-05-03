'use client';
/**
 * LinkGraph — verbatim React port of design/analyst.html (lines 376-727).
 *
 * Algorithm constants intentionally MATCH the JS source exactly:
 *   k = 110, repulsion (k*k*6)/d2, attraction (d*d)/k * 0.035
 *   gravity 0.12 (primary) / 0.006 (others)
 *   integration: vx *= 0.78; x += vx * 0.06
 *   no-overlap PAD = 14, 3 inner passes per sim iter, 80 passes for reflow
 *   sim iterations: 380
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { useEntityModal } from "@/components/EntityDetailModal";
import type { GraphResponse, GraphNode, GraphEdge } from "@/lib/types";

const VB_W = 1000;
const VB_H = 600;

interface Pos { x: number; y: number; vx: number; vy: number; }
interface Box { hw: number; hh: number; }

type NodeStyle = 'card' | 'orb' | 'hex' | 'minimal' | 'badge';

function readNodeStyle(): NodeStyle {
  if (typeof document === 'undefined') return 'card';
  const v = document.documentElement.getAttribute('data-node-style') || 'card';
  return (['card', 'orb', 'hex', 'minimal', 'badge'].includes(v) ? v : 'card') as NodeStyle;
}

function nodeHalfBox(n: GraphNode, style: NodeStyle): Box {
  const isPrimary = !!n.primary;
  const labelLen = n.label?.length ?? 4;
  if (style === 'orb') {
    const r = isPrimary ? 30 : 22;
    return { hw: r + 8, hh: r + 32 };
  }
  if (style === 'hex') {
    const w = isPrimary ? 32 : 24;
    return { hw: w + 4, hh: w * 0.866 + 32 };
  }
  if (style === 'minimal') {
    const labelW = labelLen * 6 + 12;
    return { hw: labelW / 2, hh: 30 };
  }
  if (style === 'badge') {
    const w = labelLen * 5.4 + 32;
    return { hw: w / 2 + 4, hh: 16 };
  }
  // card (default)
  const w = Math.max(110, labelLen * 6.5 + 28);
  const h = n.sublabel ? 38 : 28;
  return { hw: w / 2 + 4, hh: h / 2 + 4 };
}

function initPositions(nodes: GraphNode[], existing: Record<string, Pos>): Record<string, Pos> {
  const cx = VB_W / 2, cy = VB_H / 2;
  const out: Record<string, Pos> = { ...existing };
  nodes.forEach((n, i) => {
    if (!out[n.id]) {
      const angle = (i / Math.max(1, nodes.length)) * Math.PI * 2;
      const r = n.primary ? 0 : 220 + (i % 3) * 30;
      out[n.id] = {
        x: cx + Math.cos(angle) * r + (Math.random() - 0.5) * 8,
        y: cy + Math.sin(angle) * r + (Math.random() - 0.5) * 8,
        vx: 0, vy: 0,
      };
    }
  });
  return out;
}

function simulate(
  nodes: GraphNode[],
  edges: GraphEdge[],
  positions: Record<string, Pos>,
  style: NodeStyle,
  iterations = 380,
): Record<string, Pos> {
  const cx = VB_W / 2, cy = VB_H / 2;
  const k = 110;

  const boxes: Record<string, Box> = {};
  nodes.forEach((n) => { boxes[n.id] = nodeHalfBox(n, style); });

  for (let it = 0; it < iterations; it++) {
    // Long-range repulsion (Coulomb)
    for (let i = 0; i < nodes.length; i++) {
      const A = positions[nodes[i].id];
      for (let j = i + 1; j < nodes.length; j++) {
        const B = positions[nodes[j].id];
        const dx = A.x - B.x, dy = A.y - B.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 1) d2 = 1;
        const dist = Math.sqrt(d2);
        const force = (k * k * 6) / d2;
        A.vx += (dx / dist) * force;
        A.vy += (dy / dist) * force;
        B.vx -= (dx / dist) * force;
        B.vy -= (dy / dist) * force;
      }
    }
    // Edge attraction
    for (const e of edges) {
      const A = positions[e.source], B = positions[e.target];
      if (!A || !B) continue;
      const dx = A.x - B.x, dy = A.y - B.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 0.1;
      const force = (dist * dist) / k * 0.035;
      A.vx -= (dx / dist) * force;
      A.vy -= (dy / dist) * force;
      B.vx += (dx / dist) * force;
      B.vy += (dy / dist) * force;
    }
    // Centering — primary pinned harder; others gentle
    for (const n of nodes) {
      const P = positions[n.id];
      const factor = n.primary ? 0.12 : 0.006;
      P.vx += (cx - P.x) * factor;
      P.vy += (cy - P.y) * factor;
    }
    // Integrate with damping
    for (const n of nodes) {
      const P = positions[n.id];
      P.vx *= 0.78; P.vy *= 0.78;
      P.x += P.vx * 0.06;
      P.y += P.vy * 0.06;
    }
    // Hard no-overlap pass
    const PAD = 14;
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      for (let i = 0; i < nodes.length; i++) {
        const A = positions[nodes[i].id], ba = boxes[nodes[i].id];
        for (let j = i + 1; j < nodes.length; j++) {
          const B = positions[nodes[j].id], bb = boxes[nodes[j].id];
          const dx = B.x - A.x, dy = B.y - A.y;
          const minX = ba.hw + bb.hw + PAD;
          const minY = ba.hh + bb.hh + PAD;
          const overlapX = minX - Math.abs(dx);
          const overlapY = minY - Math.abs(dy);
          if (overlapX > 0 && overlapY > 0) {
            if (overlapX < overlapY) {
              const push = (overlapX / 2) * (dx < 0 ? -1 : 1);
              if (!nodes[i].primary) A.x -= push;
              if (!nodes[j].primary) B.x += push;
            } else {
              const push = (overlapY / 2) * (dy < 0 ? -1 : 1);
              if (!nodes[i].primary) A.y -= push;
              if (!nodes[j].primary) B.y += push;
            }
            moved = true;
          }
        }
      }
      if (!moved) break;
    }
    // Constrain inside viewbox
    for (const n of nodes) {
      const P = positions[n.id], b = boxes[n.id];
      P.x = Math.max(b.hw + 8, Math.min(VB_W - b.hw - 8, P.x));
      P.y = Math.max(b.hh + 8, Math.min(VB_H - b.hh - 8, P.y));
    }
  }
  return positions;
}

function reflowSeparation(
  nodes: GraphNode[],
  positions: Record<string, Pos>,
  style: NodeStyle,
): Record<string, Pos> {
  const PAD = 14;
  const boxes: Record<string, Box> = {};
  nodes.forEach((n) => { boxes[n.id] = nodeHalfBox(n, style); });
  for (let pass = 0; pass < 80; pass++) {
    let moved = false;
    for (let i = 0; i < nodes.length; i++) {
      const A = positions[nodes[i].id], ba = boxes[nodes[i].id];
      for (let j = i + 1; j < nodes.length; j++) {
        const B = positions[nodes[j].id], bb = boxes[nodes[j].id];
        const dx = B.x - A.x, dy = B.y - A.y;
        const minX = ba.hw + bb.hw + PAD;
        const minY = ba.hh + bb.hh + PAD;
        const overlapX = minX - Math.abs(dx);
        const overlapY = minY - Math.abs(dy);
        if (overlapX > 0 && overlapY > 0) {
          if (overlapX < overlapY) {
            const push = (overlapX / 2 + 0.5) * (dx < 0 ? -1 : 1);
            if (!nodes[i].primary) A.x -= push;
            if (!nodes[j].primary) B.x += push;
          } else {
            const push = (overlapY / 2 + 0.5) * (dy < 0 ? -1 : 1);
            if (!nodes[i].primary) A.y -= push;
            if (!nodes[j].primary) B.y += push;
          }
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
  for (const n of nodes) {
    const P = positions[n.id], b = boxes[n.id];
    P.x = Math.max(b.hw + 8, Math.min(VB_W - b.hw - 8, P.x));
    P.y = Math.max(b.hh + 8, Math.min(VB_H - b.hh - 8, P.y));
  }
  return positions;
}

function NodeShape({ n, style }: { n: GraphNode; style: NodeStyle }) {
  const isPrimary = !!n.primary;
  const cls = `col-${n.type}`;

  if (style === 'orb') {
    const r = isPrimary ? 30 : 22;
    return (
      <g className={cls}>
        <circle r={r + 6} fill="var(--c)" opacity={0.12} />
        <circle r={r} fill="var(--c)" stroke="#fff" strokeWidth={2} />
        <text y={4} textAnchor="middle" fill="#fff"
          fontSize={isPrimary ? 13 : 11}
          fontFamily="DM Serif Display, serif" fontWeight={700}>
          {n.type[0]}
        </text>
        <text y={r + 14} textAnchor="middle" className="node-label" fill="var(--ink)">{n.label}</text>
        {n.sublabel && <text y={r + 27} textAnchor="middle" className="node-sublabel">{n.sublabel}</text>}
      </g>
    );
  }
  if (style === 'hex') {
    const w = isPrimary ? 32 : 24;
    const path = `M ${-w} 0 L ${-w/2} ${-w*0.866} L ${w/2} ${-w*0.866} L ${w} 0 L ${w/2} ${w*0.866} L ${-w/2} ${w*0.866} Z`;
    return (
      <g className={cls}>
        <path d={path} fill="var(--c)" stroke="#fff" strokeWidth={2} />
        <text y={4} textAnchor="middle" fill="#fff" fontSize={11} fontWeight={700}>{n.type[0]}</text>
        <text y={w + 14} textAnchor="middle" className="node-label" fill="var(--ink)">{n.label}</text>
        {n.sublabel && <text y={w + 27} textAnchor="middle" className="node-sublabel">{n.sublabel}</text>}
      </g>
    );
  }
  if (style === 'minimal') {
    return (
      <g className={cls}>
        <circle r={isPrimary ? 8 : 5} fill="var(--c)" />
        {isPrimary && <circle r={14} fill="none" stroke="var(--c)" strokeWidth={1} opacity={0.4} />}
        <text y={-12} textAnchor="middle" className="node-label" fill="var(--ink)" fontWeight={600}>{n.label}</text>
        {n.sublabel && <text y={22} textAnchor="middle" className="node-sublabel">{n.sublabel}</text>}
      </g>
    );
  }
  if (style === 'badge') {
    const w = (n.label.length * 5.4) + 32;
    return (
      <g className={cls}>
        <rect x={-w/2} y={-12} width={w} height={24} rx={12} fill="var(--c)" />
        <circle cx={-w/2 + 12} cy={0} r={5} fill="#fff" opacity={0.4} />
        <text x={-w/2 + 22} y={4} fontSize={11} fill="#fff" fontWeight={600}>{n.label}</text>
      </g>
    );
  }
  // card (default)
  const w = Math.max(110, n.label.length * 6.5 + 28);
  const h = n.sublabel ? 38 : 28;
  return (
    <g className={cls}>
      <rect x={-w/2} y={-h/2} width={w} height={h} rx={6}
        fill="var(--bg-elev)" stroke="var(--c)" strokeWidth={isPrimary ? 3 : 1.5} />
      <rect x={-w/2} y={-h/2} width={6} height={h} rx={3} fill="var(--c)" />
      <text x={-w/2 + 14} y={n.sublabel ? -3 : 4} fontSize={11} fontWeight={600} fill="var(--ink)">{n.label}</text>
      {n.sublabel && <text x={-w/2 + 14} y={11} className="node-sublabel">{n.sublabel}</text>}
    </g>
  );
}

export default function LinkGraph({ personId }: { personId: number }) {
  const [data, setData] = useState<GraphResponse | null>(null);
  const [positions, setPositions] = useState<Record<string, Pos>>({});
  const [style, setStyle] = useState<NodeStyle>(() => readNodeStyle());
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: VB_W, h: VB_H });
  const svgRef = useRef<SVGSVGElement | null>(null);
  const panRef = useRef<{ x: number; y: number; vx: number; vy: number } | null>(null);
  const modal = useEntityModal();

  // Load graph data + run full simulation when personId changes
  useEffect(() => {
    let cancelled = false;
    api.personGraph(personId).then((d) => {
      if (cancelled) return;
      const initialPositions = initPositions(d.nodes, {});
      const settled = simulate(d.nodes, d.edges, initialPositions, readNodeStyle(), 380);
      setData(d);
      setPositions({ ...settled });
      // Reset viewbox on new subject
      setViewBox({ x: 0, y: 0, w: VB_W, h: VB_H });
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [personId]);

  // On node-style change: re-run separation only (matches source behavior)
  useEffect(() => {
    const onTweaks = () => {
      const newStyle = readNodeStyle();
      setStyle(newStyle);
      setPositions((cur) => {
        if (!data) return cur;
        const next = { ...cur };
        // Deep-copy values so React sees an actual update
        for (const k of Object.keys(next)) next[k] = { ...next[k] };
        reflowSeparation(data.nodes, next, newStyle);
        return next;
      });
    };
    window.addEventListener('cpd-tweaks', onTweaks);
    return () => window.removeEventListener('cpd-tweaks', onTweaks);
  }, [data]);

  // Pan
  const onMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    // Only pan when clicking empty SVG / edges layer (not on nodes)
    const target = e.target as Element;
    if (target === svgRef.current || target.closest('g.edges')) {
      panRef.current = { x: e.clientX, y: e.clientY, vx: viewBox.x, vy: viewBox.y };
    }
  };
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!panRef.current || !svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const dx = (e.clientX - panRef.current.x) / rect.width * viewBox.w;
      const dy = (e.clientY - panRef.current.y) / rect.height * viewBox.h;
      setViewBox((v) => ({ ...v, x: panRef.current!.vx - dx, y: panRef.current!.vy - dy }));
    };
    const onUp = () => { panRef.current = null; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [viewBox.w, viewBox.h]);

  // Centered zoom (around graph center, not cursor — matches source)
  const zoom = useCallback((factor: number) => {
    setViewBox((v) => {
      const cx = VB_W / 2, cy = VB_H / 2;
      const newW = Math.max(200, Math.min(VB_W * 4, v.w * factor));
      const newH = Math.max(120, Math.min(VB_H * 4, v.h * factor));
      return { x: cx - newW / 2, y: cy - newH / 2, w: newW, h: newH };
    });
  }, []);

  // Wheel zoom — needs non-passive listener to call preventDefault
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoom(e.deltaY > 0 ? 1.12 : 0.88);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoom]);

  const recenter = () => {
    setViewBox({ x: 0, y: 0, w: VB_W, h: VB_H });
    if (data) {
      const fresh = initPositions(data.nodes, {});
      const settled = simulate(data.nodes, data.edges, fresh, style, 380);
      setPositions({ ...settled });
    }
  };

  const onNodeClick = (n: GraphNode) => {
    const numId = parseInt(String(n.id).split('_').pop() || '', 10);
    const id = isNaN(numId) ? n.id : numId;
    if (n.type === 'Person' || n.type === 'Associate') {
      if (typeof id === 'number') modal.showPerson(id, { forceModal: true });
    } else if (n.type === 'Officer' && typeof id === 'number') {
      modal.showOfficer(id);
    } else if (n.type === 'Vehicle' && typeof id === 'number') {
      modal.showVehicle(id, { forceModal: true });
    } else if (n.type === 'Flock') {
      modal.showFlockScan({ id, label: n.label, camera: n.label });
    } else if (n.type === 'Location') {
      modal.showLocation(n.label);
    } else {
      modal.dispatch(n.type, id, n.label);
    }
  };

  if (!data) {
    return <div style={{padding: 32, color: 'var(--ink-3)'}}>Loading graph…</div>;
  }

  return (
    <>
      <div className="graph-overlay">
        <div style={{fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-3)'}}>
          Link analysis · Selected:{' '}
          <strong style={{color: 'var(--ink)'}}>
            {data.person.first_name} {data.person.last_name}
          </strong>
        </div>
        <div className="legend">
          <span className="legend-item"><span className="legend-dot" style={{background: 'var(--vc-violet)'}} />Person</span>
          <span className="legend-item"><span className="legend-dot" style={{background: 'var(--vc-sky)'}} />Vehicle</span>
          <span className="legend-item"><span className="legend-dot" style={{background: '#4a7a1c'}} />Location</span>
          <span className="legend-item"><span className="legend-dot" style={{background: 'var(--vc-fuchsia)'}} />Officer</span>
          <span className="legend-item"><span className="legend-dot" style={{background: '#c89200'}} />Associate</span>
          <span className="legend-item"><span className="legend-dot" style={{background: 'var(--vc-sky-deep)'}} />FLOCK</span>
        </div>
      </div>

      <div className="graph-controls">
        <button className="btn btn-sm" onClick={() => zoom(0.85)}>＋</button>
        <button className="btn btn-sm" onClick={() => zoom(1.18)}>－</button>
        <button className="btn btn-sm" onClick={recenter}>Recenter</button>
      </div>

      <svg
        ref={svgRef}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
        onMouseDown={onMouseDown}
        style={{userSelect: 'none'}}
      >
        <g className="edges">
          {data.edges.map((e, i) => {
            const a = positions[e.source], b = positions[e.target];
            if (!a || !b) return null;
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            return (
              <g key={i}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                  stroke="var(--line-strong)" strokeWidth={1.2} />
                <text x={mx} y={my - 4} textAnchor="middle" fontSize={9}
                  fill="var(--ink-3)" fontFamily="JetBrains Mono">{e.label}</text>
              </g>
            );
          })}
        </g>
        <g className="nodes">
          {data.nodes.map((n) => {
            const p = positions[n.id];
            if (!p) return null;
            return (
              <g key={n.id}
                transform={`translate(${p.x}, ${p.y})`}
                style={{cursor: 'pointer'}}
                onClick={(e) => { e.stopPropagation(); onNodeClick(n); }}
              >
                <NodeShape n={n} style={style} />
              </g>
            );
          })}
        </g>
      </svg>
    </>
  );
}
