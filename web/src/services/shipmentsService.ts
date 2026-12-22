import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import { COLLECTIONS, db } from "@/lib/firestore";
import { normalizeShipmentDoc } from "@/lib/firestoreMappers";
import type { Shipment, ShipmentStatus } from "@/lib/demoData";

/**
 * Realtime subscription to the `shipments` collection.
 * `onChange` is called every time any shipment document changes.
 */
export function subscribeShipments(
  onChange: (shipments: Shipment[]) => void,
  onError?: (e: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, COLLECTIONS.shipments),
    (snap) => {
      const list: Shipment[] = snap.docs.map((d, index) => normalizeShipmentDoc(d.data(), d.id, index));
      onChange(list);
    },
    (err) => {
      console.warn("[shipmentsService] subscription error", err.message);
      onError?.(err);
    }
  );
}

/** Upsert a shipment (used by seeding + status mutations). */
export async function upsertShipment(s: Shipment): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.shipments, s.id), s, { merge: true });
}

/** Update only the status of a shipment — drives map color + alert sync. */
export async function setShipmentStatus(
  id: string,
  status: ShipmentStatus
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.shipments, id), { status });
}

/** Bump progress / eta for an in-flight shipment. */
export async function patchShipmentTelemetry(
  id: string,
  patch: Partial<Pick<Shipment, "progress" | "etaMinutes" | "weatherImpact" | "riskScore">>
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.shipments, id), patch);
}

/**
 * Batched telemetry write — applies all rolling shipment patches in a single
 * Firestore commit, so the collection emits ONE snapshot per cycle instead of
 * N (which previously caused cascading re-render storms in the dashboard).
 */
export async function batchPatchTelemetry(
  patches: { id: string; patch: Partial<Pick<Shipment, "progress" | "etaMinutes" | "weatherImpact" | "riskScore">> }[]
): Promise<void> {
  if (patches.length === 0) return;
  const batch = writeBatch(db);
  for (const { id, patch } of patches) {
    batch.update(doc(db, COLLECTIONS.shipments, id), patch);
  }
  await batch.commit();
}
