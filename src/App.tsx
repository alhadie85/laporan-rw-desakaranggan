import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminControlDrawer, type AdminTab } from './components/AdminControlDrawer';
import { AdminLoginModal } from './components/AdminLoginModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FooterSection } from './components/FooterSection';
import { Header } from './components/Header';
import { HeroAndNoticeSection } from './components/HeroAndNoticeSection';
import { PanduanSection } from './components/PanduanSection';
import { RwDataRecapSection } from './components/RwDataRecapSection';
import { RwEditModal } from './components/RwEditModal';
import {
  DEFAULT_KADES_PHOTO_URL,
  DEFAULT_SITE_SETTINGS,
  createCompletedChecklist,
  mergeRwRecords,
} from './lib/defaultData';
import {
  checkUserIsAdmin,
  fetchRwPrivateMap,
  saveRwRecord,
  saveSiteSettings,
  subscribeRwPublic,
  subscribeSiteSettings,
} from './lib/electionService';
import { auth, testConnection } from './lib/firebase';
import {
  loadLocalAdminSession,
  loadLocalOverrides,
  saveLocalRw,
  saveLocalSettings,
  setLocalAdminSession,
  type LocalOverrides,
} from './lib/localStore';
import { validateRwInput, validateSiteSettingsInput } from './lib/validation';
import type {
  RwPrivateRecord,
  RwPublicRecord,
  SiteSettings,
} from './types/election';

function PortalContent() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isGoogleAdmin, setIsGoogleAdmin] = useState(false);
  const [isLocalAdmin, setIsLocalAdmin] = useState<boolean>(() => loadLocalAdminSession());
  const [checkingAdmin, setCheckingAdmin] = useState(false);

  const [remoteSettings, setRemoteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [settingsPersisted, setSettingsPersisted] = useState(false);
  const [rwPublicDocs, setRwPublicDocs] = useState<RwPublicRecord[]>([]);
  const [rwPrivateMap, setRwPrivateMap] = useState<Record<string, RwPrivateRecord>>({});
  const [localOverrides, setLocalOverrides] = useState<LocalOverrides>(() =>
    loadLocalOverrides(),
  );
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<AdminTab>('settings');
  const [editRwId, setEditRwId] = useState<string | null>(null);

  const isAdmin = isGoogleAdmin || isLocalAdmin;

  if (asyncError) {
    throw asyncError;
  }

  useEffect(() => {
    void testConnection();
  }, []);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setIsGoogleAdmin(false);
        setRwPrivateMap({});
        return;
      }
      setCheckingAdmin(true);
      try {
        const adminFlag = await checkUserIsAdmin(nextUser);
        setIsGoogleAdmin(adminFlag);
      } catch (err) {
        setAsyncError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setCheckingAdmin(false);
      }
    });
    return unsubAuth;
  }, []);

  useEffect(() => {
    if (!authReady) return;
    const unsubSettings = subscribeSiteSettings(
      (nextSettings, persisted) => {
        setRemoteSettings(nextSettings);
        setSettingsPersisted(persisted);
      },
      (err) => setAsyncError(err),
    );
    const unsubRw = subscribeRwPublic(
      (docs) => setRwPublicDocs(docs),
      (err) => setAsyncError(err),
    );
    return () => {
      unsubSettings();
      unsubRw();
    };
  }, [authReady]);

  const refreshPrivate = useCallback(async () => {
    if (!authReady || !isGoogleAdmin) return;
    try {
      const priv = await fetchRwPrivateMap();
      setRwPrivateMap(priv);
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  }, [authReady, isGoogleAdmin]);

  useEffect(() => {
    if (authReady && isGoogleAdmin) {
      void refreshPrivate();
    }
  }, [authReady, isGoogleAdmin, refreshPrivate]);

  const settings = useMemo<SiteSettings>(() => {
    const merged: SiteSettings = {
      ...DEFAULT_SITE_SETTINGS,
      ...remoteSettings,
      ...(localOverrides.settings || {}),
    };
    const oldDefaults = new Set([
      '',
      '/src/assets/images/kepala_desa_karanggan_asdi.jpg',
      '/src/assets/images/kades_asdi_portrait_1797345771978.jpg',
      '/assets/aistudio/photo_2026-12-15_22-30-48_13a4de1a.jpg',
    ]);
    const currentUrl = (merged.kadesPhotoUrl || '').trim();
    const isOldDefault = oldDefaults.has(currentUrl);
    return isOldDefault ? { ...merged, kadesPhotoUrl: DEFAULT_KADES_PHOTO_URL } : merged;
  }, [remoteSettings, localOverrides.settings]);

  const rwRecords = useMemo(
    () => mergeRwRecords(rwPublicDocs, rwPrivateMap, localOverrides),
    [rwPublicDocs, rwPrivateMap, localOverrides],
  );

  const editingRwRecord = useMemo(
    () => (editRwId ? rwRecords.find((r) => r.rwId === editRwId) ?? null : null),
    [editRwId, rwRecords],
  );

  function openAdminAt(tab: AdminTab) {
    setDrawerTab(tab);
    setDrawerOpen(true);
  }

  async function handleSaveSettings(nextSettings: SiteSettings) {
    const check = validateSiteSettingsInput(nextSettings);
    if (!check.valid) {
      throw new Error(check.errors.join(' '));
    }
    if (isGoogleAdmin && user) {
      await saveSiteSettings(nextSettings, user.uid);
    }
    saveLocalSettings({ ...check.sanitized });
    setLocalOverrides((prev) => ({
      ...prev,
      settings: { ...check.sanitized },
    }));
  }

  async function handleSaveRw(pub: RwPublicRecord, priv: RwPrivateRecord) {
    const check = validateRwInput(pub, priv);
    if (!check.valid) {
      throw new Error(check.errors.join(' '));
    }
    if (isGoogleAdmin && user) {
      await saveRwRecord(pub, priv, user.uid);
      await refreshPrivate();
    }
    saveLocalRw(check.sanitizedPublic, check.sanitizedPrivate);
    setLocalOverrides((prev) => ({
      ...prev,
      rwPublic: {
        ...(prev.rwPublic || {}),
        [check.sanitizedPublic.rwId]: check.sanitizedPublic,
      },
      rwPrivate: {
        ...(prev.rwPrivate || {}),
        [check.sanitizedPrivate.rwId]: check.sanitizedPrivate,
      },
    }));
  }

  async function handleMarkAllComplete() {
    const nextPubMap: Record<string, RwPublicRecord> = { ...(localOverrides.rwPublic || {}) };
    const nextPrivMap: Record<string, RwPrivateRecord> = { ...(localOverrides.rwPrivate || {}) };

    for (const rw of rwRecords) {
      const { privateData, isPersisted: _p, ...rest } = rw;
      const updatedPub: RwPublicRecord = {
        ...rest,
        checklist: createCompletedChecklist(),
        berkasStatus: 'Lengkap',
        electedTermStatus: 'Terpilih',
        berkasNotes:
          rest.berkasNotes || 'Seluruh 9 berkas administrasi telah selesai dan lengkap.',
      };
      const updatedPriv: RwPrivateRecord = {
        rwId: rw.rwId,
        nik: privateData?.nik || '',
        fullAddress: privateData?.fullAddress || '',
        whatsapp: privateData?.whatsapp || '',
        committeePhone: privateData?.committeePhone || '',
      };

      const check = validateRwInput(updatedPub, updatedPriv);
      if (!check.valid) continue;

      if (isGoogleAdmin && user) {
        await saveRwRecord(updatedPub, updatedPriv, user.uid);
      }
      saveLocalRw(check.sanitizedPublic, check.sanitizedPrivate);
      nextPubMap[check.sanitizedPublic.rwId] = check.sanitizedPublic;
      nextPrivMap[check.sanitizedPrivate.rwId] = check.sanitizedPrivate;
    }

    if (isGoogleAdmin && user) {
      await refreshPrivate();
    }

    setLocalOverrides((prev) => ({
      ...prev,
      rwPublic: nextPubMap,
      rwPrivate: nextPrivMap,
    }));
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      <Header
        tickerText={settings.tickerText}
        isAdmin={isAdmin}
        onOpenAdminLogin={() => setLoginModalOpen(true)}
        onOpenAdminPanel={() => openAdminAt('settings')}
      />

      <main className="flex-1">
        <HeroAndNoticeSection
          settings={settings}
          rwRecords={rwRecords}
          isAdmin={isAdmin}
          onEditNoticeClick={() => openAdminAt('settings')}
        />

        <RwDataRecapSection
          rwRecords={rwRecords}
          isAdmin={isAdmin}
          onEditRw={(rwId) => setEditRwId(rwId)}
        />

        <PanduanSection
          settings={settings}
          rwRecords={rwRecords}
          isAdmin={isAdmin}
        />
      </main>

      <FooterSection
        isAdmin={isAdmin}
        onOpenAdminLogin={() => setLoginModalOpen(true)}
        onOpenAdminPanel={() => openAdminAt('settings')}
      />

      <AdminLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        currentUser={user}
        isGoogleAdmin={isGoogleAdmin}
        isLocalAdmin={isLocalAdmin}
        checkingAdmin={checkingAdmin}
        onLocalLoginSuccess={() => {
          setLocalAdminSession(true);
          setIsLocalAdmin(true);
        }}
        onLocalLogout={() => {
          setLocalAdminSession(false);
          setIsLocalAdmin(false);
        }}
      />

      {isAdmin && (
        <AdminControlDrawer
          isOpen={drawerOpen}
          initialTab={drawerTab}
          onClose={() => setDrawerOpen(false)}
          user={user}
          isGoogleAdmin={isGoogleAdmin}
          isLocalAdmin={isLocalAdmin}
          settings={settings}
          settingsPersisted={settingsPersisted}
          rwRecords={rwRecords}
          onSaveSettings={handleSaveSettings}
          onMarkAllComplete={handleMarkAllComplete}
          onOpenRwEditor={(rwId) => setEditRwId(rwId)}
          onLocalLogout={() => {
            setLocalAdminSession(false);
            setIsLocalAdmin(false);
          }}
          onRefreshPrivate={refreshPrivate}
        />
      )}

      {isAdmin && (
        <RwEditModal
          isOpen={Boolean(editRwId)}
          rwRecord={editingRwRecord}
          onClose={() => setEditRwId(null)}
          onSave={handleSaveRw}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortalContent />
    </ErrorBoundary>
  );
}
