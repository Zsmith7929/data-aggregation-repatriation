'use client';
import { useEffect, useState } from "react";
import React from "react";

export function ShortcutsHost() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // ⌘K / Ctrl+K → focus omnibar
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const el = document.querySelector<HTMLInputElement>('[data-omnibar]');
        el?.focus();
        return;
      }
      // ? (without modifiers, when not typing in an input)
      if (e.key === '?' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea') return;
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!open) return null;
  return React.createElement(React.Fragment, null,
    React.createElement('div', {
      onClick: () => setOpen(false),
      style: {position:'fixed', inset:0, background:'rgba(15,15,58,0.55)', zIndex:1000}
    }),
    React.createElement('div', {
      style: {position:'fixed', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:'min(420px, 92vw)', background:'var(--bg-elev)', border:'1px solid var(--line)', borderRadius:'var(--radius-lg)', padding:'18px 22px', zIndex:1001, color:'var(--ink)'}
    },
      React.createElement('div', {className:'eyebrow', style:{marginBottom:10}}, 'Keyboard Shortcuts'),
      React.createElement('div', {style:{display:'grid', gridTemplateColumns:'auto 1fr', gap:'8px 14px', fontSize:13}},
        React.createElement('span', {className:'k', key:'k1'}, '⌘K'),
        React.createElement('span', {key:'v1'}, 'Focus omnibar'),
        React.createElement('span', {className:'k', key:'k2'}, '?'),
        React.createElement('span', {key:'v2'}, 'Show this help'),
        React.createElement('span', {className:'k', key:'k3'}, 'Esc'),
        React.createElement('span', {key:'v3'}, 'Close modal / panel'),
      ),
      React.createElement('div', {style:{marginTop:14, textAlign:'right'}},
        React.createElement('button', {className:'btn btn-sm', onClick: () => setOpen(false)}, 'Close')
      )
    )
  );
}
