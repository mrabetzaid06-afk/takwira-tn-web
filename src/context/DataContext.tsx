import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { SEED_FIELDS } from '../data/fields';
import {
  SEED_MATCHES,
  SEED_MATCH_PARTICIPANTS,
  SEED_NOTIFICATIONS,
  SEED_RESERVATIONS,
} from '../data/demoSeed';
import type {
  AppNotification,
  Field,
  FootballMatch,
  MatchParticipant,
  MatchStatus,
  Reservation,
  ReservationStatus,
} from '../types';
import {
  computeMatchStatus,
  isSlotOccupied,
  makeSlotKey,
} from '../utils/bookingLogic';
import { ensureFieldExistsInFirestore, seedDemoFieldsToFirestore } from '../utils/seedFirestore';
import { useAuth } from './AuthContext';

const DEMO_DATA_KEY = 'takwira_tn_demo_data_v1';

interface DemoStore {
  fields: Field[];
  reservations: Reservation[];
  matches: FootballMatch[];
  matchParticipants: MatchParticipant[];
  notifications: AppNotification[];
}

function defaultDemoStore(): DemoStore {
  return {
    fields: SEED_FIELDS,
    reservations: SEED_RESERVATIONS,
    matches: SEED_MATCHES,
    matchParticipants: SEED_MATCH_PARTICIPANTS,
    notifications: SEED_NOTIFICATIONS,
  };
}

function loadDemoStore(): DemoStore {
  try {
    const raw = localStorage.getItem(DEMO_DATA_KEY);
    if (!raw) return defaultDemoStore();
    const parsed = JSON.parse(raw) as Partial<DemoStore>;
    return {
      fields: Array.isArray(parsed.fields) && parsed.fields.length > 0 ? parsed.fields : SEED_FIELDS,
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : SEED_RESERVATIONS,
      matches: Array.isArray(parsed.matches) ? parsed.matches : SEED_MATCHES,
      matchParticipants: Array.isArray(parsed.matchParticipants) ? parsed.matchParticipants : SEED_MATCH_PARTICIPANTS,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : SEED_NOTIFICATIONS,
    };
  } catch {
    return defaultDemoStore();
  }
}

function saveDemoStore(store: DemoStore): void {
  try {
    localStorage.setItem(DEMO_DATA_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

function isoFromFirestore(val: unknown): string {
  if (val && typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function mapFieldDoc(d: DocumentData): Field {
  return {
    id: d.id,
    name: d.name,
    address: d.address,
    city: d.city,
    lat: Number(d.lat || 36.8),
    lng: Number(d.lng || 10.18),
    photos: Array.isArray(d.photos) ? d.photos : [],
    pricePerHour: Number(d.pricePerHour || 0),
    format: d.format || '5v5',
    surfaceType: d.surfaceType || 'Gazon synthétique',
    maxPlayers: Number(d.maxPlayers || 10),
    facilities: Array.isArray(d.facilities) ? d.facilities : [],
    openingHours: d.openingHours || '08:00 - 23:00',
    weeklyAvailability: Array.isArray(d.weeklyAvailability) ? d.weeklyAvailability : ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    description: d.description || '',
    ownerId: d.ownerId,
    ownerName: d.ownerName || 'Propriétaire',
    ownerPhone: d.ownerPhone || '',
    rating: Number(d.rating || 4.7),
    reviewCount: Number(d.reviewCount || 0),
    isAvailable: Boolean(d.isAvailable),
    isDemoData: Boolean(d.isDemoData),
    createdAt: isoFromFirestore(d.createdAt),
    updatedAt: isoFromFirestore(d.updatedAt),
  };
}

interface DataContextValue {
  fields: Field[];
  reservations: Reservation[];
  matches: FootballMatch[];
  matchParticipants: MatchParticipant[];
  notifications: AppNotification[];
  blockedSlotKeysByField: Record<string, Set<string>>;
  loadingData: boolean;
  firestoreEmptyFields: boolean;
  createReservation: (params: {
    field: Field;
    date: string;
    timeSlot: string;
    durationHours: number;
    notes?: string;
  }) => Promise<Reservation>;
  cancelReservation: (reservation: Reservation) => Promise<void>;
  updateReservationStatusByOwner: (
    reservation: Reservation,
    status: Extract<ReservationStatus, 'confirmed' | 'rejected' | 'completed'>
  ) => Promise<void>;
  createMatch: (params: {
    title: string;
    field: Field;
    date: string;
    timeSlot: string;
    maxPlayers: number;
    pricePerPlayer: number;
    skillLevel: FootballMatch['skillLevel'];
    description: string;
  }) => Promise<FootballMatch>;
  joinMatch: (match: FootballMatch, position?: string) => Promise<void>;
  leaveMatch: (match: FootballMatch) => Promise<void>;
  cancelMatch: (match: FootballMatch) => Promise<void>;
  saveOwnerField: (
    fieldInput: Omit<Field, 'id' | 'ownerId' | 'ownerName' | 'rating' | 'reviewCount' | 'isDemoData' | 'createdAt' | 'updatedAt'>,
    existingFieldId?: string
  ) => Promise<Field>;
  toggleFieldAvailability: (field: Field) => Promise<void>;
  markNotificationRead: (notifId: string) => Promise<void>;
  loadBlockedSlotsForField: (fieldId: string, date: string) => Promise<void>;
  importDemoFieldsToFirestore: () => Promise<{ importedCount: number; alreadySeeded: boolean }>;
  resetDemoData: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user, firebaseUser, authReady, isDemoMode } = useAuth();
  const useLiveFirestore = Boolean(!isDemoMode && firebaseUser && db);

  const [demoStore, setDemoStore] = useState<DemoStore>(() => loadDemoStore());
  const [liveFields, setLiveFields] = useState<Field[]>([]);
  const [liveReservations, setLiveReservations] = useState<Reservation[]>([]);
  const [liveMatches, setLiveMatches] = useState<FootballMatch[]>([]);
  const [liveParticipants, setLiveParticipants] = useState<MatchParticipant[]>([]);
  const [liveNotifications, setLiveNotifications] = useState<AppNotification[]>([]);
  const [blockedSlotKeysByField, setBlockedSlotKeysByField] = useState<Record<string, Set<string>>>({});
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const [firestoreEmptyFields, setFirestoreEmptyFields] = useState<boolean>(false);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  const reportAsyncFirestoreError = useCallback(
    (error: unknown, operationType: OperationType, path: string | null) => {
      try {
        handleFirestoreError(error, operationType, path);
      } catch (wrapped) {
        setAsyncError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
    []
  );

  const updateDemoStore = useCallback((updater: (prev: DemoStore) => DemoStore) => {
    setDemoStore((prev) => {
      const next = updater(prev);
      saveDemoStore(next);
      return next;
    });
  }, []);

  // Load public fields & matches from Firestore when in live Firebase mode
  const refreshLivePublicCatalog = useCallback(async () => {
    if (!db) return;
    const firestoreDb = db;
    setLoadingData(true);
    try {
      let loadedFields: Field[] = [];
      try {
        const fieldsSnap = await getDocs(
          query(
            collection(firestoreDb, 'fields'),
            where('isAvailable', 'in', [true, false]),
            limit(50)
          )
        );
        loadedFields = fieldsSnap.docs.map((d) => mapFieldDoc(d.data()));
        setFirestoreEmptyFields(loadedFields.length === 0);
        setLiveFields(loadedFields.length > 0 ? loadedFields : SEED_FIELDS);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'fields');
      }

      let loadedMatches: FootballMatch[] = [];
      try {
        const matchesSnap = await getDocs(
          query(
            collection(firestoreDb, 'matches'),
            where('status', 'in', ['open', 'full', 'cancelled', 'completed']),
            limit(50)
          )
        );
        loadedMatches = matchesSnap.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: d.id,
              title: d.title,
              fieldId: d.fieldId,
              fieldName: d.fieldName,
              fieldCity: d.fieldCity,
              creatorId: d.creatorId,
              creatorName: d.creatorName,
              date: d.date,
              timeSlot: d.timeSlot,
              maxPlayers: Number(d.maxPlayers),
              currentPlayersCount: Number(d.currentPlayersCount),
              pricePerPlayer: Number(d.pricePerPlayer),
              skillLevel: d.skillLevel,
              description: d.description || '',
              status: d.status as MatchStatus,
              isDemoData: Boolean(d.isDemoData),
              createdAt: isoFromFirestore(d.createdAt),
              updatedAt: isoFromFirestore(d.updatedAt),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setLiveMatches(loadedMatches);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'matches');
      }

      // Load participants for loaded matches using matchId-scoped queries
      if (loadedMatches.length > 0) {
        try {
          const participantSnaps = await Promise.all(
            loadedMatches.slice(0, 20).map((m) =>
              getDocs(
                query(
                  collection(firestoreDb, 'matchParticipants'),
                  where('matchId', '==', m.id),
                  limit(30)
                )
              )
            )
          );
          setLiveParticipants((prev) => {
            const byId = new Map(prev.map((p) => [p.id, p]));
            for (const snap of participantSnaps) {
              for (const docSnap of snap.docs) {
                const d = docSnap.data();
                byId.set(d.id, {
                  id: d.id,
                  matchId: d.matchId,
                  userId: d.userId,
                  userName: d.userName,
                  position: d.position || '',
                  joinedAt: isoFromFirestore(d.joinedAt),
                });
              }
            }
            return Array.from(byId.values());
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.LIST, 'matchParticipants');
        }
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!useLiveFirestore || !db || !firebaseUser) {
      return;
    }

    refreshLivePublicCatalog().catch((err) => {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    });

    const uid = firebaseUser.uid;
    // Live listener for player reservations
    const playerResQuery = query(
      collection(db, 'reservations'),
      where('userId', '==', uid),
      limit(50)
    );
    const ownerResQuery = query(
      collection(db, 'reservations'),
      where('ownerId', '==', uid),
      limit(50)
    );

    let playerDocs: Reservation[] = [];
    let ownerDocs: Reservation[] = [];

    const mergeReservations = () => {
      const map = new Map<string, Reservation>();
      for (const r of [...playerDocs, ...ownerDocs]) {
        map.set(r.id, r);
      }
      const sorted = Array.from(map.values()).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
      setLiveReservations(sorted);
    };

    const mapReservation = (d: DocumentData): Reservation => ({
      id: d.id,
      fieldId: d.fieldId,
      fieldName: d.fieldName,
      fieldCity: d.fieldCity,
      userId: d.userId,
      userName: d.userName,
      ownerId: d.ownerId,
      date: d.date,
      timeSlot: d.timeSlot,
      durationHours: Number(d.durationHours),
      totalPrice: Number(d.totalPrice),
      status: d.status as ReservationStatus,
      notes: d.notes || '',
      slotKey: d.slotKey,
      isDemoData: Boolean(d.isDemoData),
      createdAt: isoFromFirestore(d.createdAt),
      updatedAt: isoFromFirestore(d.updatedAt),
    });

    const unsubPlayerRes = onSnapshot(
      playerResQuery,
      (snap) => {
        playerDocs = snap.docs.map((docSnap) => mapReservation(docSnap.data()));
        mergeReservations();
      },
      (error) => reportAsyncFirestoreError(error, OperationType.LIST, 'reservations')
    );

    const unsubOwnerRes = onSnapshot(
      ownerResQuery,
      (snap) => {
        ownerDocs = snap.docs.map((docSnap) => mapReservation(docSnap.data()));
        mergeReservations();
      },
      (error) => reportAsyncFirestoreError(error, OperationType.LIST, 'reservations')
    );

    const notifQuery = query(
      collection(db, 'notifications'),
      where('userId', '==', uid),
      limit(30)
    );
    const unsubNotif = onSnapshot(
      notifQuery,
      (snap) => {
        const list = snap.docs
          .map((docSnap) => {
            const d = docSnap.data();
            return {
              id: d.id,
              userId: d.userId,
              title: d.title,
              message: d.message,
              type: d.type,
              read: Boolean(d.read),
              createdAt: isoFromFirestore(d.createdAt),
            } as AppNotification;
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setLiveNotifications(list);
      },
      (error) => reportAsyncFirestoreError(error, OperationType.LIST, 'notifications')
    );

    // Load current user's match participations with explicit userId filter
    getDocs(
      query(
        collection(db, 'matchParticipants'),
        where('userId', '==', uid),
        limit(50)
      )
    )
      .then((snap) => {
        setLiveParticipants((prev) => {
          const byId = new Map(prev.map((p) => [p.id, p]));
          for (const docSnap of snap.docs) {
            const d = docSnap.data();
            byId.set(d.id, {
              id: d.id,
              matchId: d.matchId,
              userId: d.userId,
              userName: d.userName,
              position: d.position || '',
              joinedAt: isoFromFirestore(d.joinedAt),
            });
          }
          return Array.from(byId.values());
        });
      })
      .catch((error) => reportAsyncFirestoreError(error, OperationType.LIST, 'matchParticipants'));

    return () => {
      unsubPlayerRes();
      unsubOwnerRes();
      unsubNotif();
    };
  }, [authReady, firebaseUser, refreshLivePublicCatalog, reportAsyncFirestoreError, useLiveFirestore]);

  const loadBlockedSlotsForField = useCallback(
    async (fieldId: string, date: string) => {
      if (!useLiveFirestore || !db) return;
      try {
        const snap = await getDocs(
          query(
            collection(db, 'bookingLocks'),
            where('fieldId', '==', fieldId),
            where('date', '==', date),
            limit(24)
          )
        );
        const set = new Set<string>();
        snap.docs.forEach((docSnap) => {
          const d = docSnap.data();
          if (d.slotKey) set.add(d.slotKey);
        });
        setBlockedSlotKeysByField((prev) => ({
          ...prev,
          [`${fieldId}_${date}`]: set,
        }));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'bookingLocks');
      }
    },
    [useLiveFirestore]
  );

  const activeFields = useLiveFirestore ? liveFields : demoStore.fields;
  const activeReservations = useLiveFirestore ? liveReservations : demoStore.reservations;
  const activeMatches = useLiveFirestore ? liveMatches : demoStore.matches;
  const activeParticipants = useLiveFirestore ? liveParticipants : demoStore.matchParticipants;
  const activeNotifications = useLiveFirestore ? liveNotifications : demoStore.notifications;

  const createReservation: DataContextValue['createReservation'] = async ({
    field,
    date,
    timeSlot,
    durationHours,
    notes,
  }) => {
    if (!user) throw new Error('Veuillez vous connecter pour réserver un terrain.');
    const safeDuration = Math.max(1, Math.min(4, Math.floor(durationHours || 1)));
    const blockedSet = blockedSlotKeysByField[`${field.id}_${date}`] || new Set<string>();
    if (isSlotOccupied(field.id, date, timeSlot, safeDuration, activeReservations, blockedSet)) {
      throw new Error('Ce créneau horaire vient déjà d’être réservé. Choisissez un autre horaire.');
    }

    const totalPrice = Math.round(field.pricePerHour * safeDuration);
    const resId = `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const slotKey = makeSlotKey(field.id, date, timeSlot);
    const nowIso = new Date().toISOString();

    if (!useLiveFirestore || !db || !firebaseUser) {
      const newRes: Reservation = {
        id: resId,
        fieldId: field.id,
        fieldName: field.name,
        fieldCity: field.city,
        userId: user.uid,
        userName: user.displayName,
        ownerId: field.ownerId,
        date,
        timeSlot,
        durationHours,
        totalPrice,
        status: 'pending',
        notes: notes?.trim() || '',
        slotKey,
        isDemoData: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      const newNotif: AppNotification = {
        id: `notif_${Date.now()}`,
        userId: user.uid,
        title: 'Demande de réservation enregistrée (Démo)',
        message: `${field.name} le ${date} à ${timeSlot} (${totalPrice} TND).`,
        type: 'reservation',
        read: false,
        createdAt: nowIso,
      };
      updateDemoStore((prev) => ({
        ...prev,
        reservations: [newRes, ...prev.reservations],
        notifications: [newNotif, ...prev.notifications],
      }));
      return newRes;
    }

    if (firestoreEmptyFields) {
      await seedDemoFieldsToFirestore();
      await refreshLivePublicCatalog();
    }

    const authoritativeOwnerId = await ensureFieldExistsInFirestore(field);

    const batch = writeBatch(db);
    const resRef = doc(db, 'reservations', resId);
    const startHour = Number(timeSlot.split(':')[0]);

    // Lock each occupied hour slot
    for (let i = 0; i < safeDuration; i += 1) {
      const hr = `${String(startHour + i).padStart(2, '0')}:00`;
      const key = makeSlotKey(field.id, date, hr);
      batch.set(doc(db, 'bookingLocks', key), {
        slotKey: key,
        reservationId: resId,
        fieldId: field.id,
        userId: firebaseUser.uid,
        ownerId: authoritativeOwnerId,
        date,
        timeSlot: hr,
        createdAt: serverTimestamp(),
      });
    }

    const safeUserName = (user.displayName.trim().length >= 2 ? user.displayName.trim() : 'Joueur Takwira').slice(0, 80);

    batch.set(resRef, {
      id: resId,
      fieldId: field.id,
      fieldName: field.name.slice(0, 100),
      fieldCity: field.city.slice(0, 60),
      userId: firebaseUser.uid,
      userName: safeUserName,
      ownerId: authoritativeOwnerId,
      date,
      timeSlot,
      durationHours: safeDuration,
      totalPrice,
      status: 'pending',
      notes: (notes || '').trim().slice(0, 300),
      slotKey,
      isDemoData: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const notifId = `notif_${Date.now()}`;
    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      userId: authoritativeOwnerId,
      title: 'Nouvelle demande de réservation',
      message: `${user.displayName} souhaite réserver ${field.name} le ${date} à ${timeSlot}.`.slice(0, 300),
      type: 'reservation',
      read: false,
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      await loadBlockedSlotsForField(field.id, date);
      return {
        id: resId,
        fieldId: field.id,
        fieldName: field.name,
        fieldCity: field.city,
        userId: firebaseUser.uid,
        userName: user.displayName,
        ownerId: authoritativeOwnerId,
        date,
        timeSlot,
        durationHours: safeDuration,
        totalPrice,
        status: 'pending',
        notes: notes?.trim() || '',
        slotKey,
        isDemoData: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reservations/${resId}`);
    }
  };

  const cancelReservation = async (reservation: Reservation) => {
    if (!user) return;
    if (!useLiveFirestore || !db || !firebaseUser) {
      updateDemoStore((prev) => ({
        ...prev,
        reservations: prev.reservations.map((r) =>
          r.id === reservation.id
            ? { ...r, status: 'cancelled', updatedAt: new Date().toISOString() }
            : r
        ),
      }));
      return;
    }

    const batch = writeBatch(db);
    batch.update(doc(db, 'reservations', reservation.id), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });

    const startHour = Number(reservation.timeSlot.split(':')[0]);
    for (let i = 0; i < reservation.durationHours; i += 1) {
      const hr = `${String(startHour + i).padStart(2, '0')}:00`;
      const key = makeSlotKey(reservation.fieldId, reservation.date, hr);
      batch.delete(doc(db, 'bookingLocks', key));
    }

    try {
      await batch.commit();
      await loadBlockedSlotsForField(reservation.fieldId, reservation.date);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reservations/${reservation.id}`);
    }
  };

  const updateReservationStatusByOwner: DataContextValue['updateReservationStatusByOwner'] = async (
    reservation,
    status
  ) => {
    if (!user) return;
    if (!useLiveFirestore || !db || !firebaseUser) {
      updateDemoStore((prev) => ({
        ...prev,
        reservations: prev.reservations.map((r) =>
          r.id === reservation.id
            ? { ...r, status, updatedAt: new Date().toISOString() }
            : r
        ),
      }));
      return;
    }

    const batch = writeBatch(db);
    batch.update(doc(db, 'reservations', reservation.id), {
      status,
      updatedAt: serverTimestamp(),
    });

    if (status === 'rejected') {
      const startHour = Number(reservation.timeSlot.split(':')[0]);
      for (let i = 0; i < reservation.durationHours; i += 1) {
        const hr = `${String(startHour + i).padStart(2, '0')}:00`;
        const key = makeSlotKey(reservation.fieldId, reservation.date, hr);
        batch.delete(doc(db, 'bookingLocks', key));
      }
    }

    const notifId = `notif_${Date.now()}`;
    const label = status === 'confirmed' ? 'confirmée' : status === 'rejected' ? 'refusée' : 'terminée';
    batch.set(doc(db, 'notifications', notifId), {
      id: notifId,
      userId: reservation.userId,
      title: `Réservation ${label}`,
      message: `Votre demande pour ${reservation.fieldName} (${reservation.date} à ${reservation.timeSlot}) a été ${label}.`.slice(0, 300),
      type: 'reservation',
      read: false,
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reservations/${reservation.id}`);
    }
  };

  const createMatch: DataContextValue['createMatch'] = async ({
    title,
    field,
    date,
    timeSlot,
    maxPlayers,
    pricePerPlayer,
    skillLevel,
    description,
  }) => {
    if (!user) throw new Error('Veuillez vous connecter pour créer un match.');
    const matchId = `match_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const participantId = `${matchId}_${user.uid}`;
    const nowIso = new Date().toISOString();

    const newMatch: FootballMatch = {
      id: matchId,
      title: title.trim(),
      fieldId: field.id,
      fieldName: field.name,
      fieldCity: field.city,
      creatorId: user.uid,
      creatorName: user.displayName,
      date,
      timeSlot,
      maxPlayers,
      currentPlayersCount: 1,
      pricePerPlayer,
      skillLevel,
      description: description.trim(),
      status: 'open',
      isDemoData: !useLiveFirestore,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const firstParticipant: MatchParticipant = {
      id: participantId,
      matchId,
      userId: user.uid,
      userName: user.displayName,
      position: user.favoritePosition || 'Milieu',
      joinedAt: nowIso,
    };

    if (!useLiveFirestore || !db || !firebaseUser) {
      updateDemoStore((prev) => ({
        ...prev,
        matches: [newMatch, ...prev.matches],
        matchParticipants: [firstParticipant, ...prev.matchParticipants],
      }));
      return newMatch;
    }

    if (firestoreEmptyFields) {
      await seedDemoFieldsToFirestore();
      await refreshLivePublicCatalog();
    }
    await ensureFieldExistsInFirestore(field);

    try {
      const safeCreatorName = (user.displayName.trim().length >= 2 ? user.displayName.trim() : 'Joueur Takwira').slice(0, 80);
      const batch = writeBatch(db);
      batch.set(doc(db, 'matches', matchId), {
        ...newMatch,
        title: newMatch.title.slice(0, 100),
        fieldName: newMatch.fieldName.slice(0, 100),
        fieldCity: newMatch.fieldCity.slice(0, 60),
        creatorName: safeCreatorName,
        description: newMatch.description.slice(0, 600),
        isDemoData: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'matchParticipants', participantId), {
        id: participantId,
        matchId,
        userId: firebaseUser.uid,
        userName: safeCreatorName,
        position: (user.favoritePosition || 'Polyvalent').slice(0, 40),
        joinedAt: serverTimestamp(),
      });
      await batch.commit();
      setLiveMatches((prev) => [newMatch, ...prev]);
      setLiveParticipants((prev) => [firstParticipant, ...prev]);
      return newMatch;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `matches/${matchId}`);
    }
  };

  const joinMatch = async (match: FootballMatch, position?: string) => {
    if (!user) throw new Error('Veuillez vous connecter pour rejoindre ce match.');
    if (match.status !== 'open' || match.currentPlayersCount >= match.maxPlayers) {
      throw new Error('Ce match est déjà complet ou fermé.');
    }
    const participantId = `${match.id}_${user.uid}`;
    if (activeParticipants.some((p) => p.id === participantId)) {
      throw new Error('Vous êtes déjà inscrit à ce match.');
    }

    const nextCount = match.currentPlayersCount + 1;
    const nextStatus = computeMatchStatus(nextCount, match.maxPlayers, match.status);
    const nowIso = new Date().toISOString();
    const newParticipant: MatchParticipant = {
      id: participantId,
      matchId: match.id,
      userId: user.uid,
      userName: user.displayName,
      position: position || user.favoritePosition || 'Polyvalent',
      joinedAt: nowIso,
    };

    if (!useLiveFirestore || !db || !firebaseUser) {
      updateDemoStore((prev) => ({
        ...prev,
        matches: prev.matches.map((m) =>
          m.id === match.id
            ? { ...m, currentPlayersCount: nextCount, status: nextStatus, updatedAt: nowIso }
            : m
        ),
        matchParticipants: [...prev.matchParticipants, newParticipant],
      }));
      return;
    }

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'matchParticipants', participantId), {
        id: participantId,
        matchId: match.id,
        userId: firebaseUser.uid,
        userName: user.displayName.slice(0, 80),
        position: (position || user.favoritePosition || 'Polyvalent').slice(0, 40),
        joinedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'matches', match.id), {
        currentPlayersCount: nextCount,
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setLiveMatches((prev) =>
        prev.map((m) =>
          m.id === match.id
            ? { ...m, currentPlayersCount: nextCount, status: nextStatus, updatedAt: nowIso }
            : m
        )
      );
      setLiveParticipants((prev) => [...prev, newParticipant]);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `matches/${match.id}`);
    }
  };

  const leaveMatch = async (match: FootballMatch) => {
    if (!user) return;
    const participantId = `${match.id}_${user.uid}`;
    if (!activeParticipants.some((p) => p.id === participantId)) return;

    const nextCount = Math.max(0, match.currentPlayersCount - 1);
    const nextStatus = computeMatchStatus(nextCount, match.maxPlayers, match.status);
    const nowIso = new Date().toISOString();

    if (!useLiveFirestore || !db || !firebaseUser) {
      updateDemoStore((prev) => ({
        ...prev,
        matches: prev.matches.map((m) =>
          m.id === match.id
            ? { ...m, currentPlayersCount: nextCount, status: nextStatus, updatedAt: nowIso }
            : m
        ),
        matchParticipants: prev.matchParticipants.filter((p) => p.id !== participantId),
      }));
      return;
    }

    try {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'matchParticipants', participantId));
      batch.update(doc(db, 'matches', match.id), {
        currentPlayersCount: nextCount,
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setLiveMatches((prev) =>
        prev.map((m) =>
          m.id === match.id
            ? { ...m, currentPlayersCount: nextCount, status: nextStatus, updatedAt: nowIso }
            : m
        )
      );
      setLiveParticipants((prev) => prev.filter((p) => p.id !== participantId));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `matches/${match.id}`);
    }
  };

  const cancelMatch = async (match: FootballMatch) => {
    if (!user || match.creatorId !== user.uid) return;
    const nowIso = new Date().toISOString();

    if (!useLiveFirestore || !db || !firebaseUser) {
      updateDemoStore((prev) => ({
        ...prev,
        matches: prev.matches.map((m) =>
          m.id === match.id ? { ...m, status: 'cancelled', updatedAt: nowIso } : m
        ),
      }));
      return;
    }

    try {
      await updateDoc(doc(db, 'matches', match.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      setLiveMatches((prev) =>
        prev.map((m) => (m.id === match.id ? { ...m, status: 'cancelled', updatedAt: nowIso } : m))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `matches/${match.id}`);
    }
  };

  const saveOwnerField: DataContextValue['saveOwnerField'] = async (
    fieldInput,
    existingFieldId
  ) => {
    if (!user) throw new Error('Connexion requise.');
    const nowIso = new Date().toISOString();
    const fieldId = existingFieldId || `field_custom_${Date.now()}`;

    const fullField: Field = {
      ...fieldInput,
      id: fieldId,
      ownerId: user.uid,
      ownerName: user.displayName,
      rating: 4.8,
      reviewCount: 0,
      isDemoData: !useLiveFirestore,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    if (!useLiveFirestore || !db || !firebaseUser) {
      updateDemoStore((prev) => {
        const exists = prev.fields.some((f) => f.id === fieldId);
        return {
          ...prev,
          fields: exists
            ? prev.fields.map((f) => (f.id === fieldId ? { ...f, ...fieldInput, updatedAt: nowIso } : f))
            : [fullField, ...prev.fields],
        };
      });
      return fullField;
    }

    if (existingFieldId && firestoreEmptyFields) {
      await seedDemoFieldsToFirestore();
      await refreshLivePublicCatalog();
    }

    try {
      const ref = doc(db, 'fields', fieldId);
      if (existingFieldId) {
        await updateDoc(ref, {
          name: fieldInput.name.slice(0, 100),
          address: fieldInput.address.slice(0, 200),
          city: fieldInput.city.slice(0, 60),
          lat: fieldInput.lat,
          lng: fieldInput.lng,
          photos: fieldInput.photos.slice(0, 6),
          pricePerHour: fieldInput.pricePerHour,
          format: fieldInput.format,
          surfaceType: fieldInput.surfaceType,
          maxPlayers: fieldInput.maxPlayers,
          facilities: fieldInput.facilities.slice(0, 10),
          openingHours: fieldInput.openingHours,
          weeklyAvailability: fieldInput.weeklyAvailability.slice(0, 7),
          description: fieldInput.description.slice(0, 1200),
          ownerName: user.displayName.slice(0, 80),
          ownerPhone: (fieldInput.ownerPhone || user.phone || '').slice(0, 24),
          isAvailable: fieldInput.isAvailable,
          updatedAt: serverTimestamp(),
        });
      } else {
        const batch = writeBatch(db);
        batch.set(ref, {
          id: fieldId,
          name: fieldInput.name.slice(0, 100),
          address: fieldInput.address.slice(0, 200),
          city: fieldInput.city.slice(0, 60),
          lat: fieldInput.lat,
          lng: fieldInput.lng,
          photos: fieldInput.photos.slice(0, 6),
          pricePerHour: fieldInput.pricePerHour,
          format: fieldInput.format,
          surfaceType: fieldInput.surfaceType,
          maxPlayers: fieldInput.maxPlayers,
          facilities: fieldInput.facilities.slice(0, 10),
          openingHours: fieldInput.openingHours,
          weeklyAvailability: fieldInput.weeklyAvailability.slice(0, 7),
          description: fieldInput.description.slice(0, 1200),
          ownerId: firebaseUser.uid,
          ownerName: user.displayName.slice(0, 80),
          ownerPhone: (fieldInput.ownerPhone || user.phone || '').slice(0, 24),
          rating: 5,
          reviewCount: 0,
          isAvailable: fieldInput.isAvailable,
          isDemoData: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
      }
      await refreshLivePublicCatalog();
      return fullField;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `fields/${fieldId}`);
    }
  };

  const toggleFieldAvailability = async (field: Field) => {
    if (!user) return;
    if (!useLiveFirestore || !db || !firebaseUser) {
      updateDemoStore((prev) => ({
        ...prev,
        fields: prev.fields.map((f) =>
          f.id === field.id
            ? { ...f, isAvailable: !f.isAvailable, updatedAt: new Date().toISOString() }
            : f
        ),
      }));
      return;
    }

    try {
      if (firestoreEmptyFields) {
        await seedDemoFieldsToFirestore();
      }
      await updateDoc(doc(db, 'fields', field.id), {
        isAvailable: !field.isAvailable,
        updatedAt: serverTimestamp(),
      });
      await refreshLivePublicCatalog();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `fields/${field.id}`);
    }
  };

  const markNotificationRead = async (notifId: string) => {
    if (!useLiveFirestore || !db || !firebaseUser) {
      updateDemoStore((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
      }));
      return;
    }
    try {
      await updateDoc(doc(db, 'notifications', notifId), { read: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `notifications/${notifId}`);
    }
  };

  const importDemoFieldsToFirestore = async () => {
    const res = await seedDemoFieldsToFirestore();
    await refreshLivePublicCatalog();
    return res;
  };

  const resetDemoData = () => {
    const fresh = defaultDemoStore();
    saveDemoStore(fresh);
    setDemoStore(fresh);
  };

  if (asyncError) {
    throw asyncError;
  }

  return (
    <DataContext.Provider
      value={{
        fields: activeFields,
        reservations: activeReservations,
        matches: activeMatches,
        matchParticipants: activeParticipants,
        notifications: activeNotifications,
        blockedSlotKeysByField,
        loadingData,
        firestoreEmptyFields,
        createReservation,
        cancelReservation,
        updateReservationStatusByOwner,
        createMatch,
        joinMatch,
        leaveMatch,
        cancelMatch,
        saveOwnerField,
        toggleFieldAvailability,
        markNotificationRead,
        loadBlockedSlotsForField,
        importDemoFieldsToFirestore,
        resetDemoData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData doit être utilisé dans DataProvider');
  return ctx;
}
