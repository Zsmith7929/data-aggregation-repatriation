'use client';
import { use } from "react";
import { RequireAuth } from "@/lib/auth";
import PersonView from "./PersonView";
import './person.css';

export default function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const personId = parseInt(id, 10);
  return (
    <RequireAuth>
      <PersonView personId={personId} />
    </RequireAuth>
  );
}
