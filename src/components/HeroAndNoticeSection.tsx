import { FileEdit } from 'lucide-react';
import { normalizeBerkasStatus } from '../lib/validation';
import type { RwCombinedRecord, SiteSettings } from '../types/election';

interface HeroAndNoticeSectionProps {
  settings: SiteSettings;
  rwRecords: RwCombinedRecord[];
  isAdmin: boolean;
  onEditNoticeClick: () => void;
}

export function HeroAndNoticeSection({
  settings,
  rwRecords,
  isAdmin,
  onEditNoticeClick,
}: HeroAndNoticeSectionProps) {

  const totalRw = rwRecords.length;
  const lengkapCount = rwRecords.filter(
    (r) => normalizeBerkasStatus(r.berkasStatus) === 'Lengkap',
  ).length;
  const inProgressOrIncompleteCount = rwRecords.filter((r) => {
    const st = normalizeBerkasStatus(r.berkasStatus);
    return st === 'Belum Lengkap' || st === 'Menunggu Verifikasi';
  }).length;
  const progressPercent = totalRw > 0 ? Math.round((lengkapCount / totalRw) * 100) : 0;

  return (
    <section id="beranda" className="pt-8 sm:pt-12 pb-12 border-b border-stone-200 bg-[#FBF9F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Hero: Official Title + Sambutan Kepala Desa + Foto Kantor Desa */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-mono tracking-wider text-stone-600">
                Pemerintah Desa Karanggan · Kecamatan Gunung Putri, Kabupaten Bogor
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-stone-900 leading-[1.14] text-balance">
                {settings.heroTitle}
              </h1>
              <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-2xl">
                {settings.heroSubtitle}
              </p>
            </div>

            {/* Sambutan Singkat Kepala Desa */}
            <div className="bg-white border border-stone-200 rounded-lg p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
                <div>
                  <p className="text-xs font-mono text-[#92400E]">
                    Sambutan Resmi {settings.kadesTitle}
                  </p>
                  <p className="font-serif text-lg font-semibold text-stone-900">
                    {settings.kadesName}
                  </p>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onEditNoticeClick}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FBF9F5] text-stone-800 border border-stone-300 rounded-md hover:bg-stone-100 transition-colors cursor-pointer no-print"
                  >
                    <FileEdit className="w-3.5 h-3.5" />
                    <span>Ubah Teks</span>
                  </button>
                )}
              </div>
              <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                {settings.kadesMessage}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 no-print">
              <a
                href="#data-rw"
                className="px-5 py-2.5 text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] transition-colors whitespace-nowrap shrink-0"
              >
                Lihat Data RW
              </a>
              <a
                href="#panduan"
                className="px-5 py-2.5 text-sm font-medium bg-white text-stone-800 border border-stone-300 rounded-md hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0"
              >
                Panduan Persyaratan Berkas
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="flex flex-col bg-white border border-stone-200 rounded-lg overflow-hidden">
              <img
                src="/assets/aistudio/kantor_desa_karanggan_13a4de1a.jpg"
                alt="Kantor Pemerintah Desa Karanggan, Kecamatan Gunung Putri, Kabupaten Bogor"
                className="w-full aspect-[4/3] object-cover object-center"
              />
              <figcaption className="px-4 py-3 bg-[#FBF9F5] border-t border-stone-200 flex items-center justify-between gap-2">
                <div>
                  <p className="font-serif text-sm font-semibold text-stone-900">
                    Kantor Desa Karanggan
                  </p>
                  <p className="text-xs text-stone-500">
                    Kec. Gunung Putri, Kab. Bogor
                  </p>
                </div>
                <span className="text-[11px] font-mono text-stone-500 whitespace-nowrap">
                  2027–2030
                </span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Ringkasan Statistik Cepat (KPI + Progress Bar) */}
        <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200">
            <div className="p-5 space-y-1">
              <p className="text-xs text-stone-500">Total RW Terdata</p>
              <p className="text-2xl font-serif font-semibold text-stone-900 font-mono tabular-nums">
                {totalRw} RW
              </p>
              <p className="text-xs text-stone-600">Kadus 1, Kadus 2, &amp; Kadus 3</p>
            </div>

            <div className="p-5 space-y-1">
              <p className="text-xs text-stone-500">Jumlah Berkas Lengkap</p>
              <p className="text-2xl font-serif font-semibold text-emerald-800 font-mono tabular-nums">
                {lengkapCount} RW
              </p>
              <p className="text-xs text-stone-600">Seluruh 9 dokumen terverifikasi</p>
            </div>

            <div className="p-5 space-y-1">
              <p className="text-xs text-stone-500">Belum Lengkap / Dalam Proses</p>
              <p className="text-2xl font-serif font-semibold text-amber-800 font-mono tabular-nums">
                {inProgressOrIncompleteCount} RW
              </p>
              <p className="text-xs text-stone-600">Menunggu verifikasi / pelengkapan</p>
            </div>

            <div className="p-5 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs text-stone-500">Progres Keseluruhan</p>
                <span className="font-mono text-sm font-semibold text-[#1E3A8A] tabular-nums">
                  {progressPercent}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Persentase progres kelengkapan berkas RW"
                className="w-full h-2.5 bg-stone-200 rounded-full overflow-hidden"
              >
                <div
                  className="h-full bg-[#1E3A8A] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-xs text-stone-600 font-mono tabular-nums">
                {lengkapCount} dari {totalRw} RW selesai
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
