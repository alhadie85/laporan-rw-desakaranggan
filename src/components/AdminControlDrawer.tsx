import { signOut, type User } from 'firebase/auth';
import {
  CheckCircle2,
  Database,
  FileText,
  ImagePlus,
  LogOut,
  RotateCcw,
  Save,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { DEFAULT_KADES_PHOTO_URL, DUSUN_GROUPS } from '../lib/defaultData';
import {
  addSecondaryAdmin,
  fetchAdminsList,
  initializeVillageDatabase,
} from '../lib/electionService';
import { auth } from '../lib/firebase';
import { compressImageFileToDataUrl } from '../lib/validation';
import type {
  AdminUserRecord,
  RwCombinedRecord,
  SiteSettings,
} from '../types/election';

export type AdminTab = 'settings' | 'rw' | 'account';

interface AdminControlDrawerProps {
  isOpen: boolean;
  initialTab: AdminTab;
  onClose: () => void;
  user: User | null;
  isGoogleAdmin: boolean;
  isLocalAdmin: boolean;
  settings: SiteSettings;
  settingsPersisted: boolean;
  rwRecords: RwCombinedRecord[];
  onSaveSettings: (nextSettings: SiteSettings) => Promise<void>;
  onMarkAllComplete: () => Promise<void>;
  onOpenRwEditor: (rwId: string) => void;
  onLocalLogout: () => void;
  onRefreshPrivate: () => Promise<void>;
}

export function AdminControlDrawer({
  isOpen,
  initialTab,
  onClose,
  user,
  isGoogleAdmin,
  isLocalAdmin,
  settings,
  settingsPersisted,
  rwRecords,
  onSaveSettings,
  onMarkAllComplete,
  onOpenRwEditor,
  onLocalLogout,
  onRefreshPrivate,
}: AdminControlDrawerProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [initializingDb, setInitializingDb] = useState(false);

  const [adminsList, setAdminsList] = useState<AdminUserRecord[]>([]);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setSettingsForm(settings);
      setFeedback(null);
    }
  }, [isOpen, initialTab, settings]);

  useEffect(() => {
    if (isOpen && activeTab === 'account' && isGoogleAdmin) {
      fetchAdminsList()
        .then(setAdminsList)
        .catch(() => setAdminsList([]));
    }
  }, [isOpen, activeTab, isGoogleAdmin]);

  if (!isOpen) return null;

  const unpersistedCount = rwRecords.filter((r) => !r.isPersisted).length;

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    setUploadingPhoto(true);
    try {
      const compressedDataUrl = await compressImageFileToDataUrl(file);
      setSettingsForm((prev) => ({ ...prev, kadesPhotoUrl: compressedDataUrl }));
      setFeedback({
        type: 'success',
        text: 'Foto baru berhasil dimuat. Tekan "Simpan Konten & Foto" untuk menerbitkan.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal memproses file foto.',
      });
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  }

  async function handleSaveSettingsSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSavingSettings(true);
    try {
      await onSaveSettings(settingsForm);
      setFeedback({
        type: 'success',
        text: isGoogleAdmin
          ? 'Konten penting, teks berjalan, dan foto Kepala Desa berhasil disimpan ke Firestore.'
          : 'Konten penting, teks berjalan, dan foto Kepala Desa berhasil disimpan.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menyimpan pengaturan portal.',
      });
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleInitializeDatabase() {
    if (!isGoogleAdmin || !user) return;
    setFeedback(null);
    setInitializingDb(true);
    try {
      const existingIds = new Set(
        rwRecords.filter((r) => r.isPersisted).map((r) => r.rwId),
      );
      await initializeVillageDatabase(settingsForm, existingIds, user.uid);
      await onRefreshPrivate();
      setFeedback({
        type: 'success',
        text: 'Seluruh 13 data RW dan pengaturan awal Desa Karanggan berhasil diinisialisasi ke Firestore.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menginisialisasi database.',
      });
    } finally {
      setInitializingDb(false);
    }
  }

  async function handleAddAdmin(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setAddingAdmin(true);
    try {
      await addSecondaryAdmin(newAdminUid, newAdminEmail, newAdminName);
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      const updated = await fetchAdminsList();
      setAdminsList(updated);
      setFeedback({ type: 'success', text: 'Admin baru berhasil ditambahkan.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menambahkan admin.',
      });
    } finally {
      setAddingAdmin(false);
    }
  }

  async function handleLogoutAll() {
    if (isLocalAdmin) onLocalLogout();
    if (user) await signOut(auth);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-drawer-title"
    >
      <div className="w-full max-w-2xl bg-[#FBF9F5] h-full flex flex-col border-l border-stone-200 shadow-2xl">
        <div className="px-6 py-4 bg-white border-b border-stone-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-mono text-stone-500">
              {isGoogleAdmin && user?.email
                ? `Admin Cloud · ${user.email}`
                : 'Admin-Control · Panitia Desa Karanggan'}
            </p>
            <h2 id="admin-drawer-title" className="font-serif text-xl font-semibold text-stone-900">
              Panel Kontrol Admin Desa Karanggan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Panel Admin"
            className="p-2 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 bg-white border-b border-stone-200 flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('settings');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#1E3A8A] text-white'
                : 'bg-[#F3EFE7] text-stone-700 hover:text-stone-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Teks, Ticker &amp; Foto Kades</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('rw');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'rw'
                ? 'bg-[#1E3A8A] text-white'
                : 'bg-[#F3EFE7] text-stone-700 hover:text-stone-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Pilih &amp; Edit 13 RW</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('account');
              setFeedback(null);
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'account'
                ? 'bg-[#1E3A8A] text-white'
                : 'bg-[#F3EFE7] text-stone-700 hover:text-stone-900'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Akun &amp; Keluar</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isGoogleAdmin && (unpersistedCount > 0 || !settingsPersisted) && (
            <div className="bg-white border border-stone-300 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium text-stone-900">
                  Sinkronisasi Database Cloud ({unpersistedCount} RW belum tersimpan)
                </p>
                <p className="text-xs text-stone-600">
                  Inisialisasi 13 RW &amp; pengaturan awal ke Firebase Firestore agar seragam di
                  semua perangkat.
                </p>
              </div>
              <button
                type="button"
                disabled={initializingDb}
                onClick={handleInitializeDatabase}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-stone-900 text-white rounded-md hover:bg-stone-800 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{initializingDb ? 'Menyimpan...' : 'Inisialisasi Cloud'}</span>
              </button>
            </div>
          )}

          {feedback && (
            <div
              className={`rounded-md p-3.5 text-xs flex items-start gap-2.5 border ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                  : 'bg-red-50 text-red-900 border-red-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{feedback.text}</span>
            </div>
          )}

          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettingsSubmit} className="space-y-6">
              <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
                <h3 className="font-serif text-lg font-semibold text-stone-900 border-b border-stone-100 pb-2">
                  Foto &amp; Identitas Kepala Desa Karanggan
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
                  <div className="sm:col-span-4 space-y-2">
                    <div className="aspect-[3/4] bg-stone-100 border border-stone-200 rounded-md overflow-hidden">
                      <img
                        src={settingsForm.kadesPhotoUrl || DEFAULT_KADES_PHOTO_URL}
                        alt={`Pratinjau ${settingsForm.kadesName}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <label className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] cursor-pointer">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>{uploadingPhoto ? 'Memproses...' : 'Unggah Foto Baru'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setSettingsForm((prev) => ({
                          ...prev,
                          kadesPhotoUrl: DEFAULT_KADES_PHOTO_URL,
                        }))
                      }
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-stone-700 border border-stone-300 rounded-md hover:bg-stone-50 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Foto Bawaan</span>
                    </button>
                  </div>

                  <div className="sm:col-span-8 space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Nama Kepala Desa
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={settingsForm.kadesName}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, kadesName: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Jabatan Resmi
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        value={settingsForm.kadesTitle}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, kadesTitle: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1">
                        Sambutan Singkat Kepala Desa
                      </label>
                      <textarea
                        rows={4}
                        required
                        maxLength={2000}
                        value={settingsForm.kadesMessage}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, kadesMessage: e.target.value }))
                        }
                        className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
                <h3 className="font-serif text-lg font-semibold text-stone-900 border-b border-stone-100 pb-2">
                  Running Ticker &amp; Tulisan Penting Portal
                </h3>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Teks Berjalan (Running Ticker Header)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={settingsForm.tickerText}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, tickerText: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Judul Utama Beranda
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={settingsForm.heroTitle}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, heroTitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Subjudul Beranda
                  </label>
                  <textarea
                    rows={2}
                    required
                    maxLength={400}
                    value={settingsForm.heroSubtitle}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Judul Pengumuman Penting
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={160}
                    value={settingsForm.importantNoticeTitle}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        importantNoticeTitle: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">
                    Isi Pengumuman Penting
                  </label>
                  <textarea
                    rows={3}
                    required
                    maxLength={2000}
                    value={settingsForm.importantNoticeBody}
                    onChange={(e) =>
                      setSettingsForm((prev) => ({
                        ...prev,
                        importantNoticeBody: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingSettings ? 'Menyimpan...' : 'Simpan Konten & Foto'}</span>
                </button>
              </div>
            </form>
          )}

          {activeTab === 'rw' && (
            <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="font-serif text-lg font-semibold text-stone-900">
                    Pilih Wilayah RW untuk Edit / Update Berkas
                  </h3>
                  <p className="text-xs text-stone-600">
                    Klik nomor RW untuk membuka form update Ketua RW terpilih, RT terpilih, no. HP
                    panitia RW, tanggal pemilihan, dan checklist 9 berkas wajib.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={markingAll}
                  onClick={async () => {
                    setFeedback(null);
                    setMarkingAll(true);
                    try {
                      await onMarkAllComplete();
                      setFeedback({
                        type: 'success',
                        text: 'Seluruh 13 RW (RW 001–RW 013) berhasil ditandai Lengkap (9/9) dan Terpilih.',
                      });
                    } catch (err) {
                      setFeedback({
                        type: 'error',
                        text:
                          err instanceof Error
                            ? err.message
                            : 'Gagal menandai seluruh RW lengkap.',
                      });
                    } finally {
                      setMarkingAll(false);
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-emerald-800 text-white rounded-md hover:bg-emerald-900 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {markingAll ? 'Memperbarui...' : 'Tandai Semua 13 RW Lengkap (9/9)'}
                  </span>
                </button>
              </div>

              <div className="space-y-4">
                {DUSUN_GROUPS.map((group) => (
                  <div key={group.dusun} className="space-y-2 border-b border-stone-100 pb-4 last:border-0 last:pb-0">
                    <p className="text-xs font-semibold text-stone-800">
                      {group.kadusLabel} — {group.dusun} ({group.rangeLabel})
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {group.rwNumbers.map((num) => {
                        const rwId = `rw-${num}`;
                        const rec = rwRecords.find((r) => r.rwId === rwId);
                        return (
                          <button
                            key={rwId}
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenRwEditor(rwId);
                            }}
                            className="p-3 text-left bg-[#FBF9F5] border border-stone-200 rounded-md hover:border-[#1E3A8A] hover:bg-blue-50/40 transition-colors cursor-pointer"
                          >
                            <p className="font-mono text-sm font-semibold text-stone-900 tabular-nums">
                              RW {num}
                            </p>
                            <p className="text-[11px] text-stone-600 truncate mt-0.5">
                              {rec?.electedName || 'Belum ditetapkan'}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'account' && (
            <div className="space-y-6">
              <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
                <h3 className="font-serif text-lg font-semibold text-stone-900 border-b border-stone-100 pb-2">
                  Sesi Administrator Aktif
                </h3>
                <p className="text-sm text-stone-700">
                  {isGoogleAdmin && user?.email
                    ? `Masuk via Google Cloud Admin: ${user.email}`
                    : 'Masuk via Admin-Control Panitia Desa Karanggan.'}
                </p>
                {isLocalAdmin && !isGoogleAdmin && (
                  <p className="text-xs text-stone-500 leading-relaxed">
                    Perubahan Anda tersimpan otomatis di browser ini. Masuk menggunakan akun
                    Google Admin untuk menyinkronkan data ke database cloud Firestore lintas
                    perangkat.
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleLogoutAll}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-stone-900 text-white rounded-md hover:bg-stone-800 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar dari Mode Admin</span>
                </button>
              </div>

              {isGoogleAdmin && (
                <form
                  onSubmit={handleAddAdmin}
                  className="bg-white border border-stone-200 rounded-lg p-5 space-y-4"
                >
                  <h3 className="font-serif text-lg font-semibold text-stone-900 border-b border-stone-100 pb-2">
                    Tambahkan Operator Admin Cloud
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      placeholder="Firebase Auth UID"
                      className="px-3 py-2 text-xs font-mono bg-white border border-stone-300 rounded-md"
                    />
                    <input
                      type="email"
                      required
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="Email Google"
                      className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-md"
                    />
                    <input
                      type="text"
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      placeholder="Nama Operator"
                      className="px-3 py-2 text-xs bg-white border border-stone-300 rounded-md"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={addingAdmin}
                    className="px-4 py-2 text-xs font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] disabled:opacity-60 cursor-pointer"
                  >
                    {addingAdmin ? 'Menambahkan...' : 'Daftarkan Admin'}
                  </button>
                  {adminsList.length > 0 && (
                    <ul className="pt-2 border-t border-stone-100 divide-y divide-stone-100 text-xs">
                      {adminsList.map((adm) => (
                        <li key={adm.uid} className="py-2 flex items-center justify-between">
                          <span className="font-medium text-stone-900">{adm.displayName}</span>
                          <span className="font-mono text-stone-500">{adm.email}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
