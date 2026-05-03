'use client';
import { RequireAuth, useAuth } from "@/lib/auth";
import StatusStrip from "./StatusStrip";
import Omnibar from "./Omnibar";
import StatRow from "./StatRow";
import LiveFeed from "./LiveFeed";
import BeatMap from "./BeatMap";
import BoloCard from "./BoloCard";
import RightRail from "./RightRail";
import './officer.css';

export default function OfficerPage() {
  return (
    <RequireAuth roles={['officer', 'command']}>
      <OfficerInner />
    </RequireAuth>
  );
}

function OfficerInner() {
  const { user } = useAuth();
  return (
    <div className="officer-shell">
      <StatusStrip user={user!} />
      <Omnibar />
      <div className="main-grid">
        <StatRow />
        <LiveFeed />
        <BeatMap />
        <BoloCard />
        <RightRail />
      </div>
    </div>
  );
}
