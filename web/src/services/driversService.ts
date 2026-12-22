import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { COLLECTIONS, db } from "@/lib/firestore";
import { normalizeDriverDoc } from "@/lib/firestoreMappers";
import type { Driver } from "@/lib/demoData";

export function subscribeDrivers(
  onChange: (drivers: Driver[]) => void,
  onError?: (e: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, COLLECTIONS.drivers),
    (snap) => {
      onChange(snap.docs.map((d, index) => normalizeDriverDoc(d.data(), d.id, index)));
    },
    (err) => {
      console.warn("[driversService] subscription error", err.message);
      onError?.(err);
    }
  );
}

export async function upsertDriver(d: Driver): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.drivers, d.id), d, { merge: true });
}

export async function setDriverStatus(
  id: string,
  status: Driver["status"]
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.drivers, id), { status });
}
