'use client';
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import './login.css';

type Persona = 'officer' | 'analyst' | 'command';

const DEMO_USERS: Record<Persona, { username: string; password: string; full_name: string }> = {
  officer: { username: 'ofc.okafor', password: 'demo', full_name: 'Ofc. Okafor' },
  analyst: { username: 'a.chu',      password: 'demo', full_name: 'A. Chu' },
  command: { username: 'capt.diaz',  password: 'demo', full_name: 'Capt. Diaz' },
};

const PERSONA_LABEL: Record<Persona, string> = {
  officer: 'Officer',
  analyst: 'Analyst',
  command: 'Command',
};

const ROUTE_ALLOWED: Record<Persona, Persona[]> = {
  officer: ['officer', 'command'],
  analyst: ['analyst', 'command'],
  command: ['command'],
};

function inferTargetPersona(next: string | null): Persona | null {
  if (!next) return null;
  if (next.startsWith('/officer')) return 'officer';
  if (next.startsWith('/analyst')) return 'analyst';
  if (next.startsWith('/command')) return 'command';
  return null;
}

function LoginForm() {
  const { user, login, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams?.get('next') || null;
  const isSwitch = searchParams?.get('switch') === '1';

  const target = useMemo(() => inferTargetPersona(next), [next]);
  const targetLabel = target ? PERSONA_LABEL[target] : null;
  const demoForTarget = target ? DEMO_USERS[target] : null;

  const [username, setUsername] = useState(demoForTarget?.username ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Clear any pre-existing session once on mount when arriving with switch=1
  // (or when the existing session can't access the requested target). After the
  // user submits credentials below we don't want this firing again, so it's
  // gated by a ref that only runs the check during the first render cycle.
  const initialUserRef = useRef(user);
  const sessionCleared = useRef(false);
  useEffect(() => {
    if (sessionCleared.current) return;
    sessionCleared.current = true;
    const initial = initialUserRef.current;
    if (!initial) return;
    const mismatch = target && !ROUTE_ALLOWED[target].includes(initial.persona);
    if (isSwitch || mismatch) {
      logout();
      if (isSwitch) {
        router.replace(next ? `/login?next=${encodeURIComponent(next)}` : '/login');
      }
    }
  }, [target, isSwitch, logout, next, router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const u = await login(username, password);
      if (next && target && !ROUTE_ALLOWED[target].includes(u.persona)) {
        setError(`These credentials are for ${PERSONA_LABEL[u.persona]} — they don't have ${targetLabel} access.`);
        logout();
        return;
      }
      const home = u.persona === 'command' ? '/command'
                : u.persona === 'analyst' ? '/analyst' : '/officer';
      router.push(next || home);
    } catch {
      setError("Invalid credentials");
    } finally {
      setSubmitting(false);
    }
  };

  const fill = (u: { username: string; password: string }) => {
    setUsername(u.username);
    setPassword(u.password);
    setError(null);
  };

  const heading = targetLabel ? `Sign in as ${targetLabel}` : 'Sign in';
  const subline = targetLabel
    ? `Single Pane · ${targetLabel} workspace`
    : 'Single Pane · Sign in';

  return (
    <div className="login-shell">
      <div className="login-card card card-pad">
        <h1 className="display" style={{margin: 0, fontSize: 28}}>{heading}</h1>
        <p style={{color: 'var(--ink-3)', marginTop: 4, fontSize: 13}}>{subline}</p>

        <form onSubmit={onSubmit} style={{marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12}}>
          <label className="field">
            Username
            <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} autoFocus required />
          </label>
          <label className="field">
            Password
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <div className="badge badge-danger" style={{padding:'6px 10px'}}>{error}</div>}
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div style={{marginTop: 28, paddingTop: 18, borderTop: '1px solid var(--line)'}}>
          <div className="eyebrow" style={{marginBottom: 10}}>
            {targetLabel ? `Demo account for ${targetLabel}` : 'Demo accounts (click to fill)'}
          </div>
          <div style={{display: 'flex', flexWrap: 'wrap', gap: 8}}>
            {target ? (
              <button
                type="button"
                onClick={() => fill(DEMO_USERS[target])}
                className="btn btn-sm"
                style={{borderStyle: 'dashed'}}
                title={`Username: ${DEMO_USERS[target].username} · Password: demo`}
              >
                {targetLabel} ({DEMO_USERS[target].full_name})
              </button>
            ) : (
              (Object.keys(DEMO_USERS) as Persona[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => fill(DEMO_USERS[p])}
                  className="btn btn-sm"
                  style={{borderStyle: 'dashed'}}
                  title={`Username: ${DEMO_USERS[p].username} · Password: demo`}
                >
                  {PERSONA_LABEL[p]} ({DEMO_USERS[p].full_name})
                </button>
              ))
            )}
          </div>
          <div style={{marginTop:10, fontSize:11, color:'var(--ink-3)', fontFamily:'var(--mono)'}}>
            Password for all demo accounts: <code>demo</code>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{padding: 32, color: 'var(--ink-3)'}}>Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
