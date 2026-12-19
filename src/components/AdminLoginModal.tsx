import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { auth, googleProvider } from '../lib/firebase';
import { verifyLocalAdminCredentials } from '../lib/validation';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  isGoogleAdmin: boolean;
  isLocalAdmin: boolean;
  checkingAdmin: boolean;
  onLocalLoginSuccess: () => void;
  onLocalLogout: () => void;
}

export function AdminLoginModal({
  isOpen,
  onClose,
  currentUser,
  isGoogleAdmin,
  isLocalAdmin,
  checkingAdmin,
  onLocalLoginSuccess,
  onLocalLogout,
}: AdminLoginModalProps) {
  const [loginMode, setLoginMode] = useState<'local' | 'google'>('local');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleLocalSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const ok = await verifyLocalAdminCredentials(username, password);
      if (!ok) {
        setErrorMsg('Username atau kata sandi admin tidak sesuai.');
        return;
      }
      setUsername('');
      setPassword('');
      onLocalLoginSuccess();
      onClose();
    } catch {
      setErrorMsg('Gagal memverifikasi kredensial admin.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg('Jendela masuk Google ditutup sebelum proses selesai.');
      } else if (msg.includes('popup-blocked')) {
        setErrorMsg('Browser memblokir pop-up Google. Gunakan tab Username & Kata Sandi.');
      } else {
        setErrorMsg(`Gagal masuk Google: ${msg}`);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignOut() {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signOut(auth);
    } finally {
      setLoading(false);
    }
  }

  const alreadyAdmin = isGoogleAdmin || isLocalAdmin;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
    >
      <div className="w-full max-w-md bg-white border border-stone-200 rounded-lg shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4 bg-[#FBF9F5]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#1E3A8A]" />
            <h2 id="admin-login-title" className="font-serif text-lg font-semibold text-stone-900">
              Login Admin-Control
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog login"
            className="p-1.5 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {alreadyAdmin ? (
            <div className="space-y-4">
              <p className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md p-3">
                Anda sudah masuk sebagai Administrator
                {isGoogleAdmin && currentUser?.email
                  ? ` (${currentUser.email})`
                  : ' (Mode Kontrol Panitia)'}
                .
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-2.5 text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] transition-colors cursor-pointer"
                >
                  Buka Kontrol Admin
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (isLocalAdmin) onLocalLogout();
                    if (currentUser) await handleGoogleSignOut();
                  }}
                  className="px-4 py-2.5 text-xs font-medium bg-white text-stone-700 border border-stone-300 rounded-md hover:bg-stone-50 cursor-pointer"
                >
                  Keluar
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                role="tablist"
                aria-label="Metode Login Admin"
                className="grid grid-cols-2 gap-1 p-1 bg-[#F3EFE7] border border-stone-200 rounded-lg"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginMode === 'local'}
                  onClick={() => {
                    setLoginMode('local');
                    setErrorMsg(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    loginMode === 'local'
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Username &amp; Sandi
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={loginMode === 'google'}
                  onClick={() => {
                    setLoginMode('google');
                    setErrorMsg(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    loginMode === 'google'
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Akun Google Cloud
                </button>
              </div>

              {errorMsg && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
                  {errorMsg}
                </p>
              )}

              {loginMode === 'local' ? (
                <form onSubmit={handleLocalSubmit} className="space-y-4" autoComplete="off">
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Masuk untuk mengelola kelengkapan 9 berkas RW, data Ketua RW &amp; RT
                    terpilih, teks berjalan, serta foto Kepala Desa Karanggan.
                  </p>
                  <div>
                    <label
                      htmlFor="admin-username"
                      className="block text-xs font-medium text-stone-700 mb-1"
                    >
                      Username Admin
                    </label>
                    <input
                      id="admin-username"
                      type="text"
                      required
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Masukkan username"
                      className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-medium text-stone-700 mb-1"
                    >
                      Kata Sandi
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="admin-password"
                        type="password"
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Masukkan kata sandi"
                        className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full px-4 py-2.5 text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {loading ? 'Memverifikasi...' : 'Masuk Kontrol Admin'}
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Gunakan akun Google Administrator Desa Karanggan untuk sinkronisasi
                    langsung ke database cloud Firebase Firestore.
                  </p>
                  {checkingAdmin ? (
                    <p className="text-xs text-stone-500">Memeriksa hak akses administrator...</p>
                  ) : currentUser && !isGoogleAdmin ? (
                    <div className="space-y-3">
                      <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-md p-3">
                        Akun <span className="font-mono">{currentUser.email}</span> belum
                        terdaftar sebagai Admin Cloud Desa Karanggan.
                      </p>
                      <button
                        type="button"
                        onClick={handleGoogleSignOut}
                        className="w-full px-4 py-2 text-xs font-medium bg-stone-100 text-stone-800 rounded-md hover:bg-stone-200 cursor-pointer"
                      >
                        Keluar Akun Google
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleGoogleLogin}
                      className="w-full px-4 py-2.5 text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {loading ? 'Menghubungkan...' : 'Masuk dengan Akun Google Admin'}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
