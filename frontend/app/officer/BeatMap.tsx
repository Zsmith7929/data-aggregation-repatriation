'use client';
import dynamic from "next/dynamic";

const BeatMapInner = dynamic(() => import("./BeatMapInner"), {
  ssr: false,
  loading: () => (
    <div className="card">
      <div className="card-head">
        <h3>Beat map · live</h3>
      </div>
      <div className="map" style={{display:'grid', placeItems:'center', color:'var(--ink-3)', fontSize:12}}>
        Loading map…
      </div>
    </div>
  ),
});

export default function BeatMap() {
  return <BeatMapInner />;
}
