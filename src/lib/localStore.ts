import type { RwPrivateRecord, RwPublicRecord, SiteSettings } from '../types/election';

const STORAGE_KEY_SETTINGS = 'karanggan_rw_settings_v2';
const STORAGE_KEY_RW_PUBLIC = 'karanggan_rw_public_v2';
const STORAGE_KEY_RW_PRIVATE = 'karanggan_rw_private_v2';
const STORAGE_KEY_LOCAL_SESSION = 'karanggan_local_admin_session_v2';

export interface LocalOverrides {
  settings?: SiteSettings;
  rwPublic?: Record<string, RwPublicRecord>;
  rwPrivate?: Record<string, RwPrivateRecord>;
}

export function loadLocalOverrides(): LocalOverrides {
  try {
    const rawSettings = localStorage.getItem(STORAGE_KEY_SETTINGS);
    const rawPub = localStorage.getItem(STORAGE_KEY_RW_PUBLIC);
    const rawPriv = localStorage.getItem(STORAGE_KEY_RW_PRIVATE);
    return {
      settings: rawSettings ? (JSON.parse(rawSettings) as SiteSettings) : undefined,
      rwPublic: rawPub ? (JSON.parse(rawPub) as Record<string, RwPublicRecord>) : undefined,
      rwPrivate: rawPriv ? (JSON.parse(rawPriv) as Record<string, RwPrivateRecord>) : undefined,
    };
  } catch {
    return {};
  }
}

export function saveLocalSettings(settings: SiteSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function saveLocalRw(pub: RwPublicRecord, priv: RwPrivateRecord): void {
  try {
    const existing = loadLocalOverrides();
    const nextPub = { ...(existing.rwPublic || {}), [pub.rwId]: pub };
    const nextPriv = { ...(existing.rwPrivate || {}), [priv.rwId]: priv };
    localStorage.setItem(STORAGE_KEY_RW_PUBLIC, JSON.stringify(nextPub));
    localStorage.setItem(STORAGE_KEY_RW_PRIVATE, JSON.stringify(nextPriv));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadLocalAdminSession(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY_LOCAL_SESSION) === 'true';
  } catch {
    return false;
  }
}

export function setLocalAdminSession(active: boolean): void {
  try {
    if (active) {
      sessionStorage.setItem(STORAGE_KEY_LOCAL_SESSION, 'true');
    } else {
      sessionStorage.removeItem(STORAGE_KEY_LOCAL_SESSION);
    }
  } catch {
    // Ignore storage errors
  }
}
