'use client';
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import './login.css';

const DEMO_USERS = [
  { username: 'ofc.okafor', password: 'demo', label: 'Officer (Ofc. Okafor)' },
  { username: 'a.chu',      password: 'demo', label: 'Analyst (A. Chu)' },
  { username: 'capt.diaz',  password: 'demo', label: 'Command (Capt. Diaz)' },
];

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams?.get('next') || null;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username, password);
      // login() handles redirect by persona; only reach here if next= was set explicitly
      if (next) router.push(next);
    } catch {
      setError("Invalid credentials");
    } finally {
      setSubmitting(false);
    }
  };

  const fill = (u: { username: string; password: string }) => {
    setUsername(u.username);
    setPassword(u.password);
  };

  return (
    <div className="login-shell">
      <div className="login-card card card-pad">
        <h1 className="display" style={{margin: 0, fontSize: 28}}>Concord PD</h1>
        <p style={{color: 'var(--ink-3)', marginTop: 4, fontSize: 13}}>Single Pane · Sign in</p>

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
          <div className="eyebrow" style={{marginBottom: 10}}>Demo accounts (click to fill)</div>
          <div style={{display: 'flex', flexWrap: 'wrap', gap: 8}}>
            {DEMO_USERS.map((u) => (
              <button
                key={u.username}
                type="button"
                onClick={() => fill(u)}
                className="btn btn-sm"
                style={{borderStyle: 'dashed'}}
                title={`Username: ${u.username} · Password: demo`}
              >
                {u.label}
              </button>
            ))}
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
