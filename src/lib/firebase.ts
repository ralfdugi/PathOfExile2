import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  limit,
  getDocs,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { BuildRoute } from './poe2Math';

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  const path = `users/${user.uid}`;
  try {
    const profileRef = doc(db, 'users', user.uid);
    const snap = await getDoc(profileRef);
    const displayName = (user.displayName || 'Exile').slice(0, 100);
    const photoURL = (user.photoURL || '').slice(0, 500);
    if (!snap.exists()) {
      await setDoc(profileRef, {
        uid: user.uid,
        displayName,
        ...(photoURL ? { photoURL } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
  return user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export interface SavedBuildRecord {
  id: string;
  ownerId: string;
  name: string;
  route: BuildRoute;
  level: number;
  skillId: string;
  notes?: string;
  spellLevels?: number;
  spellDamagePct?: number;
  castSpeedPct?: number;
  critChancePct?: number;
  penetrationPct?: number;
  estimatedDps: number;
}

export interface DpsBenchmarkRecord {
  id: string;
  ownerId: string;
  label: string;
  route: BuildRoute;
  skillName: string;
  dps: number;
  avgHit: number;
  castsPerSec: number;
  effectiveCrit: number;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 64) || `item-${Date.now()}`;
}

export async function saveBuildToFirestore(
  uid: string,
  payload: Omit<SavedBuildRecord, 'id' | 'ownerId'>
): Promise<SavedBuildRecord> {
  const buildId = sanitizeId(`build-${Date.now()}`);
  const path = `users/${uid}/builds/${buildId}`;
  const cleanData = {
    ownerId: uid,
    name: payload.name.trim().slice(0, 80) || 'Moja Czarodziejka',
    route: payload.route,
    level: Math.max(1, Math.min(100, Math.round(payload.level))),
    skillId: payload.skillId.toLowerCase().replace(/[^a-z0-9\-]/g, '-').slice(0, 48) || 'spark',
    notes: (payload.notes || '').slice(0, 600),
    spellLevels: Math.max(0, Math.min(20, Math.round(payload.spellLevels ?? 0))),
    spellDamagePct: Math.max(0, Math.min(2000, Number(payload.spellDamagePct ?? 0))),
    castSpeedPct: Math.max(0, Math.min(500, Number(payload.castSpeedPct ?? 0))),
    critChancePct: Math.max(0, Math.min(100, Number(payload.critChancePct ?? 0))),
    penetrationPct: Math.max(0, Math.min(150, Number(payload.penetrationPct ?? 0))),
    estimatedDps: Math.max(0, Math.min(50000000, Math.round(payload.estimatedDps))),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', uid, 'builds', buildId), cleanData);
    return { id: buildId, ...cleanData };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchUserBuilds(uid: string): Promise<SavedBuildRecord[]> {
  const path = `users/${uid}/builds`;
  try {
    const q = query(
      collection(db, 'users', uid, 'builds'),
      where('ownerId', '==', uid),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavedBuildRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function deleteUserBuild(uid: string, buildId: string): Promise<void> {
  const safeId = sanitizeId(buildId);
  const path = `users/${uid}/builds/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'builds', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveProgressToFirestore(
  uid: string,
  activeRoute: BuildRoute,
  currentLevel: number,
  checkedIds: string[]
): Promise<void> {
  const path = `users/${uid}/progress/main`;
  const boundedIds = checkedIds.filter((x) => typeof x === 'string' && x.length <= 64).slice(0, 24);
  try {
    await setDoc(doc(db, 'users', uid, 'progress', 'main'), {
      ownerId: uid,
      activeRoute,
      currentLevel: Math.max(1, Math.min(100, Math.round(currentLevel))),
      checkedIds: boundedIds,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadProgressFromFirestore(
  uid: string
): Promise<{ activeRoute: BuildRoute; currentLevel: number; checkedIds: string[] } | null> {
  const path = `users/${uid}/progress/main`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'progress', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      activeRoute: (data.activeRoute as BuildRoute) || 'lightning',
      currentLevel: Number(data.currentLevel) || 5,
      checkedIds: Array.isArray(data.checkedIds) ? data.checkedIds : [],
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveDpsBenchmarkToFirestore(
  uid: string,
  payload: Omit<DpsBenchmarkRecord, 'id' | 'ownerId'>
): Promise<DpsBenchmarkRecord> {
  const logId = sanitizeId(`dps-${Date.now()}`);
  const path = `users/${uid}/dpsLogs/${logId}`;
  const cleanData = {
    ownerId: uid,
    label: payload.label.trim().slice(0, 80) || 'Test DPS',
    route: payload.route,
    skillName: payload.skillName.slice(0, 48),
    dps: Math.max(0, Math.min(50000000, Math.round(payload.dps))),
    avgHit: Math.max(0, Math.min(20000000, Math.round(payload.avgHit))),
    castsPerSec: Math.max(0, Math.min(50, Number(payload.castsPerSec))),
    effectiveCrit: Math.max(0, Math.min(100, Number(payload.effectiveCrit))),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'users', uid, 'dpsLogs', logId), cleanData);
    return { id: logId, ...cleanData };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchDpsBenchmarks(uid: string): Promise<DpsBenchmarkRecord[]> {
  const path = `users/${uid}/dpsLogs`;
  try {
    const q = query(
      collection(db, 'users', uid, 'dpsLogs'),
      where('ownerId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DpsBenchmarkRecord, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}
