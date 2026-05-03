'use client';
import dynamic from "next/dynamic";

const Inner = dynamic(() => import("./HotlistMapInner"), {
  ssr: false,
  loading: () => (
    <div className="panel" style={{padding:0, overflow:'hidden'}}>
      <h3 style={{padding:'14px 18px', margin:0, borderBottom:'1px solid var(--line)'}}>Hotlist · 7-day</h3>
      <div style={{height:280, display:'grid', placeItems:'center', color:'var(--ink-3)', fontSize:12}}>Loading map…</div>
    </div>
  ),
});

export default function HotlistMap() {
  return <Inner />;
}
