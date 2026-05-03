'use client';
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function AppBar() {
  const pathname = usePathname() || "";
  const { user } = useAuth();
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
  const link = (key: string, label: string, href: string) => (
    <Link key={key} href={href} className={isActive(href) ? "active" : ""}>{label}</Link>
  );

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
      <div className="brand">
        <span style={{display:'inline-flex', width:28, height:32, borderRadius:8, background:'#0f0f3a', border:'1px solid rgba(76,180,231,0.5)', padding:3, boxSizing:'border-box', alignItems:'center', justifyContent:'center'}}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-icon-blue.jpg" alt="Concord" style={{width:'100%', height:'100%', objectFit:'contain', borderRadius:5, mixBlendMode:'screen'}} />
        </span>
        <div>
          <div>Concord PD</div>
          <small>Single Pane · v0.6 PoC</small>
        </div>
      </div>
      <nav className="persona-switch" aria-label="Persona switcher">
        {link('officer','Officer','/officer')}
        {link('analyst','Analyst','/analyst')}
        {link('command','Command','/command')}
      </nav>
      <div className="appbar-spacer" />
      <div style={{display:'flex', gap:10, alignItems:'center', fontSize:12, color:'rgba(255,255,255,0.7)'}}>
        <span className="dot dot-clear" title="System operational" />
        <span>All feeds operational</span>
        <span style={{opacity:0.4}}>·</span>
        <span className="mono">{clock}</span>
      </div>
      <div className="user-chip" title={user?.username || "Anonymous"}>
        <div className="avatar">{initials}</div>
        <div>
          <div style={{fontWeight:600}}>{user?.full_name ?? "—"}</div>
          <div style={{opacity:0.65, fontSize:10, lineHeight:1}}>{subline}</div>
        </div>
      </div>
    </header>
  );
}
