'use client';
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import type { User } from "@/lib/types";
import './landing.css';

type Persona = 'officer' | 'analyst' | 'command';

const ROUTE_ALLOWED: Record<Persona, Persona[]> = {
  officer: ['officer', 'command'],
  analyst: ['analyst', 'command'],
  command: ['command'],
};

const PERSONA_LABEL: Record<Persona, string> = {
  officer: 'Officer',
  analyst: 'Analyst',
  command: 'Command',
};

function ctaFor(target: Persona, user: User | null) {
  const label = PERSONA_LABEL[target];
  if (!user) {
    return { href: `/login?next=/${target}`, text: `Sign in as ${label} →`, locked: false };
  }
  if (ROUTE_ALLOWED[target].includes(user.persona)) {
    return { href: `/${target}`, text: `Continue as ${label} →`, locked: false };
  }
  return { href: `/login?next=/${target}&switch=1`, text: `Switch user to ${label} →`, locked: true };
}

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="land-shell">
      <div className="land-top">
        <div className="land-brand">
          <span style={{display:'inline-flex', width:40, height:40, borderRadius:8, background:'var(--vc-violet-3)', border:'1px solid var(--vc-sky)', padding:3, boxSizing:'border-box', alignItems:'center', justifyContent:'center'}}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-icon-blue.jpg" alt="Concord" style={{width:'100%', height:'100%', objectFit:'contain', borderRadius:5, mixBlendMode:'screen'}} />
          </span>
          <div>
            <h1>Concord PD <span style={{opacity:0.4, fontWeight:300}}>·</span> Single Pane</h1>
            <small>Concord Police Department · Intelligence Platform</small>
          </div>
        </div>
        <div className="pill-row">
          <span className="pill"><span className="dot" />Mark43 · linked</span>
          <span className="pill"><span className="dot" />Crossroads · linked</span>
          <span className="pill"><span className="dot" />FLOCK · linked</span>
          <span className="pill"><span className="dot" />Evidence.com · linked</span>
        </div>
      </div>

      <section className="hero">
        <div>
          <div style={{display:'flex', alignItems:'center', gap:14, marginBottom:22}}>
            <svg width="170" height="38" viewBox="0 0 220 50" xmlns="http://www.w3.org/2000/svg" aria-label="Concord, California">
              <text x="0" y="32" fontFamily="DM Serif Display, Georgia, serif" fontSize="32" fontStyle="italic" fill="#0f0f3a" letterSpacing="-0.5">Concord</text>
              <text x="0" y="46" fontFamily="Inter, system-ui, sans-serif" fontSize="9" fill="#6b6f8a" letterSpacing="2">CALIFORNIA · EST. 1869</text>
            </svg>
            <span style={{height:24, width:1, background:'#b9bdd1'}} />
            <span style={{fontSize:11, letterSpacing:'0.18em', textTransform:'uppercase', color:'#1a1a4f'}}>Police Department · Intelligence</span>
          </div>
          <h2>One pane.<br />Every system.<br /><em>One Concord.</em></h2>
          <p>A unified view across Mark43, Crossroads, FLOCK, and Evidence.com — purpose-built for Concord&apos;s officers, analysts, and command staff. Choose your role to enter the workspace tailored to how you work.</p>
          <div className="meta">
            <div><strong>4</strong>Connected systems</div>
            <div><strong>1.2M</strong>Records ingested</div>
            <div><strong>14m</strong>Mean query time</div>
            <div><strong>v0.6</strong>PoC build</div>
          </div>
        </div>
        <div className="hero-art">
          <svg viewBox="0 0 460 460" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="g1" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#4cb4e7" stopOpacity="0.18"/>
                <stop offset="60%" stopColor="#1a1a4f" stopOpacity="0"/>
              </radialGradient>
            </defs>
            <circle cx="230" cy="230" r="220" fill="url(#g1)"/>
            <circle cx="230" cy="230" r="140" fill="none" stroke="rgba(15,15,58,0.08)"/>
            <circle cx="230" cy="230" r="200" fill="none" stroke="rgba(15,15,58,0.05)"/>
            <g stroke="rgba(45,141,196,0.45)" strokeWidth="1">
              <line x1="230" y1="230" x2="100" y2="120"/>
              <line x1="230" y1="230" x2="360" y2="105"/>
              <line x1="230" y1="230" x2="380" y2="280"/>
              <line x1="230" y1="230" x2="120" y2="360"/>
              <line x1="230" y1="230" x2="290" y2="380"/>
              <line x1="100" y1="120" x2="60" y2="220"/>
              <line x1="360" y1="105" x2="400" y2="190"/>
              <line x1="120" y1="360" x2="290" y2="380"/>
            </g>
            <g>
              <circle cx="230" cy="230" r="34" fill="#1a1a4f"/>
              <circle cx="230" cy="230" r="34" fill="none" stroke="#4cb4e7" strokeWidth="2"/>
              <text x="230" y="234" textAnchor="middle" fontFamily="DM Serif Display" fontSize="14" fill="#fff" fontWeight="700">P</text>
              <g><circle cx="100" cy="120" r="18" fill="#fff" stroke="#1a1a4f" strokeWidth="1.5"/><text x="100" y="124" textAnchor="middle" fontSize="10" fill="#1a1a4f" fontFamily="JetBrains Mono">V</text></g>
              <g><circle cx="360" cy="105" r="18" fill="#fff" stroke="#2d8dc4" strokeWidth="1.5"/><text x="360" y="109" textAnchor="middle" fontSize="10" fill="#2d8dc4" fontFamily="JetBrains Mono">L</text></g>
              <g><circle cx="380" cy="280" r="18" fill="#fff" stroke="#1a1a4f" strokeWidth="1.5"/><text x="380" y="284" textAnchor="middle" fontSize="10" fill="#1a1a4f" fontFamily="JetBrains Mono">O</text></g>
              <g><circle cx="120" cy="360" r="18" fill="#fff" stroke="#2d8dc4" strokeWidth="1.5"/><text x="120" y="364" textAnchor="middle" fontSize="10" fill="#2d8dc4" fontFamily="JetBrains Mono">F</text></g>
              <g><circle cx="290" cy="380" r="18" fill="#fff" stroke="#1a1a4f" strokeWidth="1.5"/><text x="290" y="384" textAnchor="middle" fontSize="10" fill="#1a1a4f" fontFamily="JetBrains Mono">A</text></g>
              <g><circle cx="60" cy="220" r="13" fill="#fff" stroke="rgba(15,15,58,0.3)" strokeWidth="1"/></g>
              <g><circle cx="400" cy="190" r="13" fill="#fff" stroke="rgba(15,15,58,0.3)" strokeWidth="1"/></g>
            </g>
            <g fontFamily="JetBrains Mono" fontSize="9" fill="rgba(15,15,58,0.55)">
              <text x="100" y="92"><tspan fill="#1a1a4f">V</tspan> Vehicle</text>
              <text x="360" y="77"><tspan fill="#2d8dc4">L</tspan> Location</text>
              <text x="380" y="252"><tspan fill="#1a1a4f">O</tspan> Officer</text>
              <text x="120" y="332"><tspan fill="#2d8dc4">F</tspan> FLOCK</text>
              <text x="290" y="404"><tspan fill="#1a1a4f">A</tspan> Associate</text>
            </g>
          </svg>
        </div>
      </section>

      <div className="section-eyebrow">
        <span>Choose your view</span>
        <div className="rule" />
        <span>03 Personas</span>
      </div>

      <div className="personas">
        {(['officer', 'analyst', 'command'] as const).map((p, i) => {
          const cta = ctaFor(p, user);
          const meta = PERSONA_META[p];
          return (
            <Link
              key={p}
              href={cta.href}
              className={`persona-card${cta.locked ? ' locked' : ''}`}
              title={cta.locked ? `Your current account doesn't have ${PERSONA_LABEL[p]} access — sign in with a different user.` : undefined}
            >
              <div className="num">{String(i + 1).padStart(2, '0')}</div>
              <div className="role">{meta.role}</div>
              <h3>{meta.title}</h3>
              <p>{meta.blurb}</p>
              <ul className="features">
                {meta.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
              <span className="enter">{cta.text}</span>
            </Link>
          );
        })}
      </div>

      <div className="sysbar">
        <div className="ok"><span>Mark43 RMS</span><strong>3,184 reports</strong></div>
        <div className="ok"><span>Crossroads</span><strong>11,902 citations</strong></div>
        <div className="ok"><span>FLOCK Safety</span><strong>241,488 scans · 24h</strong></div>
        <div className="ok"><span>Evidence.com</span><strong>2,716 videos</strong></div>
        <div className="warn"><span>Active hotlist</span><strong>17 hits today</strong></div>
      </div>

      <footer>
        <div>Concord Police Department · 1350 Galindo Street · Concord, CA 94520</div>
        <div className="legal">SECURE · LEO USE ONLY · BUILD 2026.04.30</div>
      </footer>
    </div>
  );
}

const PERSONA_META: Record<Persona, { role: string; title: string; blurb: string; features: string[] }> = {
  officer: {
    role: 'Patrol',
    title: 'Officer',
    blurb: 'Quick lookup and situational awareness in the field. Type any name, plate, or address and get the whole picture.',
    features: ['Global omnibar', 'Person 360° dossier', 'Linked bodycam evidence', 'FLOCK hits map'],
  },
  analyst: {
    role: 'Intelligence Unit',
    title: 'Crime Analyst',
    blurb: 'Cross-system queries and relationship mapping. Build the picture across people, vehicles, locations, and time.',
    features: ['Advanced filters across Mark43 + Crossroads', 'Interactive link-analysis graph', 'CSV export & saved queries', 'Co-arrestee & associate detection'],
  },
  command: {
    role: 'Command Staff',
    title: 'Captain',
    blurb: 'Activity, accountability, and a real-time pulse on the department. KPIs that command can defend in a meeting.',
    features: ['30-day metric cards', 'Officer activity leaderboard', 'Bodycam compliance %', 'Live FLOCK + citations ticker'],
  },
};
