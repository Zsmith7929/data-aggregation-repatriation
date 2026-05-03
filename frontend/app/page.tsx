'use client';
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import './landing.css';

export default function Landing() {
  const { user } = useAuth();
  const cta = (persona: 'officer' | 'analyst' | 'command') => {
    if (user) return { href: `/${persona}`, label: `Continue to ${persona} →` };
    return { href: `/login?next=/${persona}`, label: 'Sign in to enter →' };
  };

  return (
    <div className="land-shell">
      <div className="land-top">
        <div className="land-brand">
          <span style={{display:'inline-flex', width:40, height:40, borderRadius:8, background:'#0f0f3a', border:'1px solid rgba(76,180,231,0.5)', padding:3, boxSizing:'border-box', alignItems:'center', justifyContent:'center'}}>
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
              <text x="0" y="32" fontFamily="DM Serif Display, Georgia, serif" fontSize="32" fontStyle="italic" fill="#ffffff" letterSpacing="-0.5">Concord</text>
              <text x="0" y="46" fontFamily="Inter, system-ui, sans-serif" fontSize="9" fill="rgba(255,255,255,0.65)" letterSpacing="2">CALIFORNIA · EST. 1869</text>
            </svg>
            <span style={{height:24, width:1, background:'rgba(255,255,255,0.2)'}} />
            <span style={{fontSize:11, letterSpacing:'0.18em', textTransform:'uppercase', color:'var(--vc-sky)'}}>Police Department · Intelligence</span>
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
                <stop offset="0%" stopColor="#4cb4e7" stopOpacity="0.4"/>
                <stop offset="60%" stopColor="#1a1a4f" stopOpacity="0"/>
              </radialGradient>
            </defs>
            <circle cx="230" cy="230" r="220" fill="url(#g1)"/>
            <circle cx="230" cy="230" r="140" fill="none" stroke="rgba(255,255,255,0.07)"/>
            <circle cx="230" cy="230" r="200" fill="none" stroke="rgba(255,255,255,0.05)"/>
            <g stroke="rgba(76,180,231,0.4)" strokeWidth="1">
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
              <circle cx="230" cy="230" r="34" fill="#4cb4e7"/>
              <circle cx="230" cy="230" r="34" fill="none" stroke="#fff" strokeWidth="2"/>
              <text x="230" y="234" textAnchor="middle" fontFamily="DM Serif Display" fontSize="14" fill="#0f0f3a" fontWeight="700">P</text>
              <g><circle cx="100" cy="120" r="18" fill="#1a1a4f" stroke="#4cb4e7" strokeWidth="1.5"/><text x="100" y="124" textAnchor="middle" fontSize="10" fill="#4cb4e7" fontFamily="JetBrains Mono">V</text></g>
              <g><circle cx="360" cy="105" r="18" fill="#1a1a4f" stroke="#b6e84d" strokeWidth="1.5"/><text x="360" y="109" textAnchor="middle" fontSize="10" fill="#b6e84d" fontFamily="JetBrains Mono">L</text></g>
              <g><circle cx="380" cy="280" r="18" fill="#1a1a4f" stroke="#e6007e" strokeWidth="1.5"/><text x="380" y="284" textAnchor="middle" fontSize="10" fill="#e6007e" fontFamily="JetBrains Mono">O</text></g>
              <g><circle cx="120" cy="360" r="18" fill="#1a1a4f" stroke="#4cb4e7" strokeWidth="1.5"/><text x="120" y="364" textAnchor="middle" fontSize="10" fill="#4cb4e7" fontFamily="JetBrains Mono">F</text></g>
              <g><circle cx="290" cy="380" r="18" fill="#1a1a4f" stroke="#4cb4e7" strokeWidth="1.5"/><text x="290" y="384" textAnchor="middle" fontSize="10" fill="#4cb4e7" fontFamily="JetBrains Mono">A</text></g>
              <g><circle cx="60" cy="220" r="13" fill="#1a1a4f" stroke="rgba(255,255,255,0.3)" strokeWidth="1"/></g>
              <g><circle cx="400" cy="190" r="13" fill="#1a1a4f" stroke="rgba(255,255,255,0.3)" strokeWidth="1"/></g>
            </g>
            <g fontFamily="JetBrains Mono" fontSize="9" fill="rgba(255,255,255,0.5)">
              <text x="100" y="92"><tspan fill="#4cb4e7">V</tspan> Vehicle</text>
              <text x="360" y="77"><tspan fill="#b6e84d">L</tspan> Location</text>
              <text x="380" y="252"><tspan fill="#e6007e">O</tspan> Officer</text>
              <text x="120" y="332"><tspan fill="#4cb4e7">F</tspan> FLOCK</text>
              <text x="290" y="404"><tspan fill="#4cb4e7">A</tspan> Associate</text>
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
        <Link href={cta('officer').href} className="persona-card">
          <div className="num">01</div>
          <div className="role">Patrol</div>
          <h3>Officer</h3>
          <p>Quick lookup and situational awareness in the field. Type any name, plate, or address and get the whole picture.</p>
          <ul className="features">
            <li>Global omnibar</li>
            <li>Person 360° dossier</li>
            <li>Linked bodycam evidence</li>
            <li>FLOCK hits map</li>
          </ul>
          <span className="enter">{cta('officer').label}</span>
        </Link>
        <Link href={cta('analyst').href} className="persona-card">
          <div className="num">02</div>
          <div className="role">Intelligence Unit</div>
          <h3>Crime Analyst</h3>
          <p>Cross-system queries and relationship mapping. Build the picture across people, vehicles, locations, and time.</p>
          <ul className="features">
            <li>Advanced filters across Mark43 + Crossroads</li>
            <li>Interactive link-analysis graph</li>
            <li>CSV export &amp; saved queries</li>
            <li>Co-arrestee &amp; associate detection</li>
          </ul>
          <span className="enter">{cta('analyst').label}</span>
        </Link>
        <Link href={cta('command').href} className="persona-card">
          <div className="num">03</div>
          <div className="role">Command Staff</div>
          <h3>Captain</h3>
          <p>Activity, accountability, and a real-time pulse on the department. KPIs that command can defend in a meeting.</p>
          <ul className="features">
            <li>30-day metric cards</li>
            <li>Officer activity leaderboard</li>
            <li>Bodycam compliance %</li>
            <li>Live FLOCK + citations ticker</li>
          </ul>
          <span className="enter">{cta('command').label}</span>
        </Link>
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
