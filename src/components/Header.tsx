import { Clock, Lock, Menu, Printer, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface HeaderProps {
  tickerText: string;
  isAdmin: boolean;
  onOpenAdminLogin: () => void;
  onOpenAdminPanel: () => void;
}

const NAV_ITEMS = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Profil Panitia', href: '#profil-panitia' },
  { label: 'Jadwal & Tahapan', href: '#jadwal-tahapan' },
  { label: 'Data RW & Kandidat', href: '#data-rw' },
  { label: 'Rekapitulasi Berkas', href: '#rekapitulasi-berkas' },
  { label: 'Panduan', href: '#panduan' },
  { label: 'Kontak/Pengaduan', href: '#kontak' },
];

function formatWibClock(now: Date): string {
  try {
    const timePart = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(now);
    const datePart = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(now);
    return `${datePart} · ${timePart.replace(/\./g, ':')} WIB`;
  } catch {
    return `${now.toLocaleTimeString('id-ID')} WIB`;
  }
}

export function Header({
  tickerText,
  isAdmin,
  onOpenAdminLogin,
  onOpenAdminPanel,
}: HeaderProps) {
  const [clockLabel, setClockLabel] = useState<string>(() => formatWibClock(new Date()));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockLabel(formatWibClock(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const cleanTicker =
    tickerText.trim() ||
    'Pengumuman Resmi Pemerintah Desa Karanggan, Kec. Gunung Putri, Kab. Bogor: Pemilihan Ketua RW Periode 2026–2031 di 13 RW.';

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-stone-200 shadow-xs">
      {/* Row 1: Identity & Utility Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
        {/* Logo Kabupaten Bogor / Desa Karanggan + Judul & Subjudul */}
        <a href="#beranda" className="flex items-center gap-2.5 min-w-0 shrink">
          <img
            src="/assets/aistudio/logo_85913436.png"
            alt="Logo Pemerintah Desa Karanggan Kabupaten Bogor"
            className="w-10 h-11 object-contain shrink-0"
          />
          <div className="min-w-0">
            <p className="font-serif text-[11px] font-bold tracking-tight text-stone-900 leading-tight truncate">
              Pemerintah Desa Karanggan
            </p>
            <p className="text-[11px] text-stone-600 leading-tight truncate">
              Kecamatan Gunung Putri, Kabupaten Bogor
            </p>
          </div>
        </a>

        {/* Desktop Utility Bar */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <div
            aria-live="off"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-stone-600 tabular-nums pr-2 border-r border-stone-200 whitespace-nowrap shrink-0"
          >
            <Clock className="w-3.5 h-3.5 text-[#1E3A8A]" />
            <span>{clockLabel}</span>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-stone-700 border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Laporan</span>
          </button>

          {isAdmin ? (
            <button
              type="button"
              onClick={onOpenAdminPanel}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Panel Admin</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-stone-900 text-white rounded-md hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Login Admin</span>
            </button>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          {isAdmin ? (
            <button
              type="button"
              onClick={onOpenAdminPanel}
              className="px-3 py-1.5 text-xs font-medium bg-[#1E3A8A] text-white rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              Admin
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="px-3 py-1.5 text-xs font-medium bg-stone-900 text-white rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="p-2 text-stone-700 border border-stone-200 rounded-md hover:bg-stone-50 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Row 2: Primary Navigation Links (Desktop) */}
      <nav
        aria-label="Navigasi Utama"
        className="hidden lg:block border-t border-stone-100 bg-[#FBF9F5]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center gap-6 overflow-x-auto">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-medium text-stone-700 hover:text-[#1E3A8A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* Running Ticker (Teks Berjalan) */}
      <div className="bg-[#1E3A8A] text-[#FBF9F5] border-t border-[#172E6E] overflow-hidden ticker-wrapper">
        <div className="flex items-center">
          <span className="px-3 py-1.5 bg-[#92400E] text-white text-[11px] font-semibold tracking-wide whitespace-nowrap shrink-0 z-10">
            Info Resmi
          </span>
          <div className="overflow-hidden flex-1 py-1.5">
            <div className="ticker-track text-xs tracking-wide">
              <span className="pr-16">{cleanTicker}</span>
              <span className="pr-16" aria-hidden="true">
                {cleanTicker}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-stone-200 px-4 py-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-stone-600 tabular-nums pb-2 border-b border-stone-100">
            <Clock className="w-3.5 h-3.5 text-[#1E3A8A]" />
            <span>{clockLabel}</span>
          </div>
          <nav className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-2.5 py-2 text-xs font-medium text-stone-700 rounded hover:bg-[#FBF9F5] hover:text-[#1E3A8A]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              window.print();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-stone-100 text-stone-800 rounded-md hover:bg-stone-200 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Laporan</span>
          </button>
        </div>
      )}
    </header>
  );
}
