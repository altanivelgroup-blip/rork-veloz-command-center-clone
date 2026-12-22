import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { COLLECTIONS, db } from "@/lib/firestore";
import { normalizeAiEventDoc } from "@/lib/firestoreMappers";
import type { CITIES } from "@/lib/demoData";

export type AiRecommendationType =
  | "backhaul"
  | "route_optimization"
  | "weather_reroute"
  | "hos_warning"
  | "vin_check"
  | "maintenance";

export interface AiEvent {
  id: string;
  type: AiRecommendationType;
  message: string;
  recommendation: string;
  confidence: number; // 0..1
  affectedShipmentId?: string;
  affectedDriverId?: string;
  affectedCorridor?: [keyof typeof CITIES, keyof typeof CITIES];
  createdAt: number;
}

export function subscribeAiEvents(
  onChange: (events: AiEvent[]) => void,
  onError?: (e: Error) => void
): Unsubscribe {
  // Cap at 50 — prevents unbounded growth from runaway synthesizers and keeps
  // snapshot payload predictable for the live AI feed.
  const q = query(collection(db, COLLECTIONS.aiEvents), orderBy("createdAt", "desc"), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      onChange(snap.docs.map((d, index) => normalizeAiEventDoc(d.data(), d.id, index)));
    },
    (err) => {
      console.warn("[aiEventsService] subscription error", err.message);
      onError?.(err);
    }
  );
}

export async function upsertAiEvent(e: AiEvent): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.aiEvents, e.id), e, { merge: true });
}

export async function pushAiEvent(
  e: Omit<AiEvent, "id" | "createdAt"> & { createdAt?: number }
): Promise<void> {
  await addDoc(collection(db, COLLECTIONS.aiEvents), {
    ...e,
    createdAt: e.createdAt ?? Date.now(),
  });
}
