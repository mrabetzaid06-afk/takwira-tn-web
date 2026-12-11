import { doc, getDoc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { SEED_FIELDS } from '../data/fields';
import type { Field } from '../types';

export function buildFieldFirestorePayload(
  field: Field,
  uid: string,
  rawDisplayName: string
) {
  const trimmedName = rawDisplayName.trim();
  const displayName = (
    trimmedName.length >= 2 ? trimmedName : 'Propriétaire Takwira TN'
  ).slice(0, 80);

  return {
    id: field.id,
    name: field.name.slice(0, 100),
    address: field.address.slice(0, 200),
    city: field.city.slice(0, 60),
    lat: field.lat,
    lng: field.lng,
    photos: field.photos.slice(0, 6),
    pricePerHour: field.pricePerHour,
    format: field.format,
    surfaceType: field.surfaceType,
    maxPlayers: field.maxPlayers,
    facilities: field.facilities.slice(0, 10),
    openingHours: field.openingHours.slice(0, 40),
    weeklyAvailability: field.weeklyAvailability.slice(0, 7),
    description: field.description.slice(0, 1200),
    ownerId: uid,
    ownerName: displayName,
    ownerPhone: (field.ownerPhone || '+216 20 000 000').slice(0, 24),
    rating: field.rating,
    reviewCount: field.reviewCount,
    isAvailable: field.isAvailable,
    isDemoData: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

/**
 * Importe les terrains de démonstration tunisiens dans Firestore sans créer de doublons.
 * Chaque terrain est indexé par son ID unique et rattaché à l'utilisateur connecté qui déclenche l'import.
 */
export async function seedDemoFieldsToFirestore(): Promise<{
  importedCount: number;
  alreadySeeded: boolean;
}> {
  if (!db || !auth?.currentUser) {
    throw new Error('Connexion Firebase requise pour importer les terrains dans Firestore.');
  }

  const uid = auth.currentUser.uid;
  const rawName = auth.currentUser.displayName || 'Propriétaire Takwira TN';
  const sentinelRef = doc(db, 'seedMeta', 'initial_tunisia_fields');

  try {
    const sentinelSnap = await getDoc(sentinelRef);
    if (sentinelSnap.exists()) {
      return { importedCount: 0, alreadySeeded: true };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'seedMeta/initial_tunisia_fields');
  }

  const firstChunk = SEED_FIELDS.slice(0, 8);
  const secondChunk = SEED_FIELDS.slice(8);

  try {
    const batch1 = writeBatch(db);
    for (const field of firstChunk) {
      batch1.set(doc(db, 'fields', field.id), buildFieldFirestorePayload(field, uid, rawName));
    }
    await batch1.commit();

    const batch2 = writeBatch(db);
    for (const field of secondChunk) {
      batch2.set(doc(db, 'fields', field.id), buildFieldFirestorePayload(field, uid, rawName));
    }
    batch2.set(sentinelRef, {
      seededBy: uid,
      count: SEED_FIELDS.length,
      seededAt: serverTimestamp(),
    });
    await batch2.commit();

    return { importedCount: SEED_FIELDS.length, alreadySeeded: false };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'fields');
  }
}

/**
 * Garantit qu'un terrain existe dans Firestore et retourne son ownerId réel en base.
 */
export async function ensureFieldExistsInFirestore(field: Field): Promise<string> {
  if (!db || !auth?.currentUser) {
    throw new Error('Connexion Firebase requise.');
  }

  const fieldRef = doc(db, 'fields', field.id);
  try {
    const existingSnap = await getDoc(fieldRef);
    if (existingSnap.exists()) {
      const data = existingSnap.data();
      return String(data.ownerId || auth.currentUser.uid);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `fields/${field.id}`);
  }

  const uid = auth.currentUser.uid;
  const rawName = auth.currentUser.displayName || 'Propriétaire Takwira TN';
  try {
    await setDoc(fieldRef, buildFieldFirestorePayload(field, uid, rawName));
    return uid;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `fields/${field.id}`);
  }
}
