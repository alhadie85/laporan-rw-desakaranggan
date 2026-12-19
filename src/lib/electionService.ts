import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  DEFAULT_RW_PRIVATE_RECORDS,
  DEFAULT_RW_PUBLIC_RECORDS,
  DEFAULT_SITE_SETTINGS,
} from './defaultData';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
} from './firebase';
import { validateRwInput, validateSiteSettingsInput } from './validation';
import type {
  AdminUserRecord,
  RwPrivateRecord,
  RwPublicRecord,
  SiteSettings,
} from '../types/election';

export function subscribeSiteSettings(
  onData: (settings: SiteSettings, isPersisted: boolean) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = 'siteSettings/main';
  const docRef = doc(db, 'siteSettings', 'main');
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as SiteSettings;
        onData({ ...DEFAULT_SITE_SETTINGS, ...data }, true);
      } else {
        onData(DEFAULT_SITE_SETTINGS, false);
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export function subscribeRwPublic(
  onData: (records: RwPublicRecord[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  const path = 'rwPublic';
  const q = query(
    collection(db, path),
    where('dusun', 'in', ['Dusun 1', 'Dusun 2', 'Dusun 3']),
    limit(20),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const docs = snapshot.docs.map((d) => d.data() as RwPublicRecord);
      onData(docs);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function checkUserIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchRwPrivateMap(): Promise<Record<string, RwPrivateRecord>> {
  const path = 'rwPrivate';
  try {
    const q = query(collection(db, path), limit(20));
    const snap = await getDocs(q);
    const map: Record<string, RwPrivateRecord> = {};
    for (const d of snap.docs) {
      map[d.id] = d.data() as RwPrivateRecord;
    }
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminsList(): Promise<AdminUserRecord[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AdminUserRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveSiteSettings(
  settings: SiteSettings,
  uid: string,
): Promise<void> {
  const validation = validateSiteSettingsInput(settings);
  if (!validation.valid) {
    throw new Error(validation.errors.join(' '));
  }
  const path = 'siteSettings/main';
  try {
    await setDoc(doc(db, 'siteSettings', 'main'), {
      ...validation.sanitized,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveRwRecord(
  pub: RwPublicRecord,
  priv: RwPrivateRecord,
  uid: string,
): Promise<void> {
  const validation = validateRwInput(pub, priv);
  if (!validation.valid) {
    throw new Error(validation.errors.join(' '));
  }

  const batch = writeBatch(db);
  batch.set(doc(db, 'rwPublic', validation.sanitizedPublic.rwId), {
    ...validation.sanitizedPublic,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });
  batch.set(doc(db, 'rwPrivate', validation.sanitizedPrivate.rwId), {
    ...validation.sanitizedPrivate,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `rwPublic/${validation.sanitizedPublic.rwId}`,
    );
  }
}

export async function initializeVillageDatabase(
  currentSettings: SiteSettings,
  existingRwIds: Set<string>,
  uid: string,
): Promise<void> {
  const validation = validateSiteSettingsInput(currentSettings);
  if (!validation.valid) {
    throw new Error(validation.errors.join(' '));
  }

  const batch = writeBatch(db);
  batch.set(doc(db, 'siteSettings', 'main'), {
    ...validation.sanitized,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  for (const rw of DEFAULT_RW_PUBLIC_RECORDS) {
    if (!existingRwIds.has(rw.rwId)) {
      const priv = DEFAULT_RW_PRIVATE_RECORDS[rw.rwId];
      const rwCheck = validateRwInput(rw, priv);
      if (rwCheck.valid) {
        batch.set(doc(db, 'rwPublic', rw.rwId), {
          ...rwCheck.sanitizedPublic,
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
        batch.set(doc(db, 'rwPrivate', rw.rwId), {
          ...rwCheck.sanitizedPrivate,
          updatedAt: serverTimestamp(),
          updatedBy: uid,
        });
      }
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch/initialize');
  }
}

export async function addSecondaryAdmin(
  adminUid: string,
  email: string,
  displayName: string,
): Promise<void> {
  const cleanUid = adminUid.trim();
  const cleanEmail = email.trim();
  const cleanName = displayName.trim().slice(0, 120);
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error('UID admin hanya boleh berisi huruf, angka, garis bawah, atau tanda hubung.');
  }
  if (!cleanEmail || cleanEmail.length < 3 || cleanEmail.length > 160) {
    throw new Error('Email admin tidak valid.');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: cleanEmail,
      displayName: cleanName || cleanEmail,
      role: 'admin',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
