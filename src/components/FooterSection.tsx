import { Clock, Mail, MapPin, MessageCircle } from 'lucide-react';

interface FooterSectionProps {
  isAdmin: boolean;
  onOpenAdminLogin: () => void;
  onOpenAdminPanel: () => void;
}

export function FooterSection({
  isAdmin,
  onOpenAdminLogin,
  onOpenAdminPanel,
}: FooterSectionProps) {
  return (
    <footer id="kontak" className="bg-stone-900 text-stone-200 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Kolom 1: Alamat Sekretariat */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/logo_85913436.png"
                alt="Logo Pemerintah Desa Karanggan"
                className="w-9 h-10 object-contain shrink-0"
              />
              <div>
                <h2 className="font-serif text-[11px] font-bold text-white leading-tight">
                  Pemerintah Desa Karanggan
                </h2>
                <p className="text-[11px] text-stone-400 leading-tight">
                  Kec. Gunung Putri, Kab. Bogor
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Alamat Sekretariat: Kantor Pemerintah Desa Karanggan, Kecamatan Gunung Putri,
                Kabupaten Bogor, Jawa Barat.
              </span>
            </p>
          </div>

          {/* Kolom 2: Kontak Resmi / Pengaduan */}
          <div className="space-y-3">
            <h3 className="font-serif text-base font-semibold text-white">
              Kontak Resmi &amp; Pengaduan
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-stone-300">
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>WhatsApp Sekretariat Panitia: Hubungi Kasi Pemerintahan Desa</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-300 shrink-0" />
                <a
                  href="mailto:pemdeskaranggan@bogorkab.go.id"
                  className="hover:text-white underline underline-offset-4"
                >
                  pemdeskaranggan@bogorkab.go.id
                </a>
              </li>
            </ul>
          </div>

          {/* Kolom 3: Jam Pelayanan */}
          <div className="space-y-3">
            <h3 className="font-serif text-base font-semibold text-white">Jam Pelayanan</h3>
            <p className="text-xs sm:text-sm text-stone-300 flex items-start gap-2.5 leading-relaxed">
              <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Senin–Jumat, 08.00–16.00 WIB
                <br />
                Sekretariat Panitia Pemilihan Ketua RW
              </span>
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-stone-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-400">
          <p>© 2026 Pemerintah Desa Karanggan — Panitia Pemilihan Ketua RW</p>
          <div className="flex items-center gap-5 no-print">
            <a href="#beranda" className="hover:text-white">
              Beranda
            </a>
            <a href="#data-rw" className="hover:text-white">
              Data RW
            </a>
            <a href="#panduan" className="hover:text-white">
              Panduan
            </a>
            <button
              type="button"
              onClick={isAdmin ? onOpenAdminPanel : onOpenAdminLogin}
              className="hover:text-white cursor-pointer"
            >
              {isAdmin ? 'Panel Admin' : 'Login Admin'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
