'use client';
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import type { User } from "@/lib/types";

type Persona = User["persona"];

const PERSONA_NAV: { key: Persona; label: string; href: string }[] = [
  { key: 'officer', label: 'Officer', href: '/officer' },
  { key: 'analyst', label: 'Analyst', href: '/analyst' },
  { key: 'command', label: 'Command', href: '/command' },
];

const ROUTE_ALLOWED: Record<Persona, Persona[]> = {
  officer: ['officer', 'command'],
  analyst: ['analyst', 'command'],
  command: ['command'],
};

export default function AppBar() {
  const pathname = usePathname() || "";
  const { user, logout } = useAuth();
  const [clock, setClock] = useState("");

  useEffect(() => {
    const tick = () => {
      setClock(new Date().toLocaleTimeString("en-US", {
        hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
      }) + " PT");
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const isActive = (prefix: string) => pathname === prefix || pathname.startsWith(prefix + "/");

  const visibleNav = PERSONA_NAV.filter((nav) => {
    if (!user) return false;
    return ROUTE_ALLOWED[nav.key].includes(user.persona);
  });

  const initials = user
    ? user.full_name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()
    : "??";
  const subline = user
    ? (user.persona === "officer" ? `Patrol · ${user.badge_number ?? ""}`
       : user.persona === "analyst" ? "Intelligence Unit"
       : "Command Staff")
    : "Not signed in";

  return (
    <header className="appbar">
      <Link href="/" className="brand" aria-label="Concord PD home">
        <span style={{display:'inline-flex', width:28, height:32, borderRadius:8, background:'#0f0f3a', border:'1px solid rgba(76,180,231,0.5)', padding:3, boxSizing:'border-box', alignItems:'center', justifyContent:'center'}}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-icon-blue.jpg" alt="Concord" style={{width:'100%', height:'100%', objectFit:'contain', borderRadius:5, mixBlendMode:'screen'}} />
        </span>
        <div>
          <div>Concord PD</div>
          <small>Single Pane · v0.6 PoC</small>
        </div>
      </Link>
      {visibleNav.length > 0 && (
        <nav className="persona-switch" aria-label="Persona switcher">
          {visibleNav.map((nav) => (
            <Link key={nav.key} href={nav.href} className={isActive(nav.href) ? "active" : ""}>{nav.label}</Link>
          ))}
        </nav>
      )}
      <div className="appbar-spacer" />
      <div style={{display:'flex', gap:10, alignItems:'center', fontSize:12, color:'rgba(255,255,255,0.7)'}}>
        <span className="dot dot-clear" title="System operational" />
        <span>All feeds operational</span>
        <span style={{opacity:0.4}}>·</span>
        <span className="mono">{clock}</span>
      </div>
      {user ? (
        <>
          <div className="user-chip" title={user.username}>
            <div className="avatar">{initials}</div>
            <div>
              <div style={{fontWeight:600}}>{user.full_name}</div>
              <div style={{opacity:0.65, fontSize:10, lineHeight:1}}>{subline}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="appbar-signout"
            title="Sign out"
          >
            Sign out
          </button>
        </>
      ) : (
        <Link href="/login" className="appbar-signout">Sign in</Link>
      )}
    </header>
  );
}
