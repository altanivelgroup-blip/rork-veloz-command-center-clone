import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { COLLECTIONS, db } from "@/lib/firestore";
import { normalizeAlertDoc } from "@/lib/firestoreMappers";
import type { AlertItem } from "@/lib/demoData";

/**
 * Firestore-shape alert. Adds a numeric `createdAt` so we can order by recency,
 * while keeping the legacy `time` field used by the UI ("1m", "4m"…).
 */
export interface AlertDoc extends AlertItem {
  createdAt: number;
}

export function subscribeAlerts(
  onChange: (alerts: AlertDoc[]) => void,
  onError?: (e: Error) => void
): Unsubscribe {
  const q = query(collection(db, COLLECTIONS.alerts), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      onChange(snap.docs.map((d, index) => normalizeAlertDoc(d.data(), d.id, index)));
    },
    (err) => {
      console.warn("[alertsService] subscription error", err.message);
      onError?.(err);
    }
  );
}

export async function upsertAlert(a: AlertDoc): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.alerts, a.id), a, { merge: true });
}

export async function pushAlert(a: Omit<AlertDoc, "id" | "createdAt"> & { createdAt?: number }): Promise<void> {
  await addDoc(collection(db, COLLECTIONS.alerts), {
    ...a,
    createdAt: a.createdAt ?? Date.now(),
  });
}
