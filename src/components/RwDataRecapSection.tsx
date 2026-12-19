import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDashed,
  Clock,
  FileWarning,
  Pencil,
  Search,
} from 'lucide-react';
import { Fragment, useState } from 'react';
import {
  CHECKLIST_ITEMS,
  countChecklistCompleted,
  normalizeBerkasStatus,
} from '../lib/validation';
import type {
  BerkasStatus,
  DusunName,
  RwCombinedRecord,
} from '../types/election';

interface RwDataRecapSectionProps {
  rwRecords: RwCombinedRecord[];
  isAdmin: boolean;
  onEditRw: (rwId: string) => void;
}

const KADUS_FILTERS: Array<{ value: 'Semua' | DusunName; label: string }> = [
  { value: 'Semua', label: 'Semua Kedusunan' },
  { value: 'Dusun 1', label: 'Kadus 1 (Dusun 1)' },
  { value: 'Dusun 2', label: 'Kadus 2 (Dusun 2)' },
  { value: 'Dusun 3', label: 'Kadus 3 (Dusun 3)' },
];

const STATUS_FILTERS: Array<'Semua' | BerkasStatus> = [
  'Semua',
  'Lengkap',
  'Belum Lengkap',
  'Menunggu Verifikasi',
  'Belum Proses',
];

function StatusIndicator({ status }: { status: BerkasStatus }) {
  if (status === 'Lengkap') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Lengkap</span>
      </span>
    );
  }
  if (status === 'Belum Lengkap') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded">
        <FileWarning className="w-3.5 h-3.5 shrink-0" />
        <span>Belum Lengkap</span>
      </span>
    );
  }
  if (status === 'Menunggu Verifikasi') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>Menunggu Verifikasi</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 bg-stone-100 border border-stone-200 px-2.5 py-1 rounded">
      <CircleDashed className="w-3.5 h-3.5 shrink-0" />
      <span>Belum Proses</span>
    </span>
  );
}

function getKadusLabel(dusun: DusunName): string {
  if (dusun === 'Dusun 1') return 'Kadus 1';
  if (dusun === 'Dusun 2') return 'Kadus 2';
  return 'Kadus 3';
}

export function RwDataRecapSection({
  rwRecords,
  isAdmin,
  onEditRw,
}: RwDataRecapSectionProps) {
  const [dusunFilter, setDusunFilter] = useState<'Semua' | DusunName>('Semua');
  const [statusFilter, setStatusFilter] = useState<'Semua' | BerkasStatus>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = rwRecords.filter((rw) => {
    const status = normalizeBerkasStatus(rw.berkasStatus);
    const matchDusun = dusunFilter === 'Semua' || rw.dusun === dusunFilter;
    const matchStatus = statusFilter === 'Semua' || status === statusFilter;
    const matchQuery =
      !normalizedQuery ||
      rw.rwLabel.toLowerCase().includes(normalizedQuery) ||
      rw.rwNumber.includes(normalizedQuery) ||
      rw.dusun.toLowerCase().includes(normalizedQuery) ||
      rw.electedName.toLowerCase().includes(normalizedQuery) ||
      (rw.electedRtName || '').toLowerCase().includes(normalizedQuery) ||
      rw.committeeChair.toLowerCase().includes(normalizedQuery);
    return matchDusun && matchStatus && matchQuery;
  });

  return (
    <section id="data-rw" className="py-14 border-b border-stone-200 bg-[#FBF9F5]">
      <div id="rekapitulasi-berkas" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 scroll-mt-32">
        {/* Heading */}
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-mono tracking-wider text-stone-500">
            Data RW, Kandidat &amp; Rekapitulasi 9 Berkas Wajib
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
            Data RW, Calon &amp; Rekapitulasi Kelengkapan Berkas
          </h2>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            Pantau status verifikasi 9 berkas wajib di seluruh 13 RW Desa Karanggan (Kadus 1:
            RW 001–005, Kadus 2: RW 006–008, Kadus 3: RW 009–013). Admin dapat memperbarui
            data Ketua RW terpilih, RT terpilih, nomor HP panitia, tanggal pemilihan, dan
            checklist berkas setelah login.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white border border-stone-200 rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center no-print">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nomor RW, nama Ketua RW, atau nama RT terpilih..."
              aria-label="Cari nomor RW, nama Ketua RW, atau nama RT terpilih"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-md text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={dusunFilter}
              onChange={(e) => setDusunFilter(e.target.value as 'Semua' | DusunName)}
              aria-label="Filter Kedusunan"
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-md text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
            >
              {KADUS_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'Semua' | BerkasStatus)}
              aria-label="Filter Status Berkas"
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-stone-300 rounded-md text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
            >
              {STATUS_FILTERS.map((st) => (
                <option key={st} value={st}>
                  {st === 'Semua' ? 'Semua Status Berkas' : st}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1 text-right text-xs font-mono text-stone-500 tabular-nums">
            {filtered.length}/13 RW
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block bg-white border border-stone-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-[#FBF9F5] text-xs font-semibold text-stone-600">
                  <th className="py-3.5 px-4 whitespace-nowrap">Nomor RW &amp; Kedusunan</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Ketua RW &amp; RT Terpilih</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Metode / Tgl. Pemilihan</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Skor Berkas</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Status Verifikasi</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap no-print">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-sm">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 px-4 text-center text-stone-500">
                      Tidak ada data RW yang sesuai dengan filter pencarian Anda.
                    </td>
                  </tr>
                ) : (
                  filtered.map((rw) => {
                    const completed = countChecklistCompleted(rw.checklist);
                    const status = normalizeBerkasStatus(rw.berkasStatus);
                    const isExpanded = expandedId === rw.rwId;

                    return (
                      <Fragment key={rw.rwId}>
                        <tr className="hover:bg-[#FBF9F5]/80 transition-colors">
                          <td className="py-4 px-4 align-middle whitespace-nowrap">
                            <p className="font-mono font-semibold text-stone-900 tabular-nums">
                              {rw.rwLabel}
                            </p>
                            <p className="text-xs text-stone-500">
                              {getKadusLabel(rw.dusun)} · {rw.dusun}
                            </p>
                          </td>

                          <td className="py-4 px-4 align-middle">
                            <p className="font-medium text-stone-900">
                              {rw.electedName || (
                                <span className="text-stone-400 font-normal">
                                  Ketua RW belum ditetapkan
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-stone-600 mt-0.5">
                              RT Terpilih:{' '}
                              {rw.electedRtName ? (
                                <span className="font-medium text-stone-800">
                                  {rw.electedRtName}
                                </span>
                              ) : (
                                <span className="text-stone-400">Belum diinput</span>
                              )}
                            </p>
                          </td>

                          <td className="py-4 px-4 align-middle whitespace-nowrap">
                            <p className="text-xs font-medium text-stone-800">
                              {rw.selectionMethod}
                            </p>
                            <p className="text-xs font-mono text-stone-500 tabular-nums mt-0.5">
                              {rw.electionDate || 'Jadwal belum diisi'}
                            </p>
                          </td>

                          <td className="py-4 px-4 align-middle whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <div className="w-20 h-1.5 bg-stone-200 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#1E3A8A] transition-all"
                                  style={{
                                    width: `${(completed / CHECKLIST_ITEMS.length) * 100}%`,
                                  }}
                                />
                              </div>
                              <span className="font-mono text-xs font-semibold text-stone-900 tabular-nums">
                                {completed}/{CHECKLIST_ITEMS.length}
                              </span>
                            </div>
                          </td>

                          <td className="py-4 px-4 align-middle whitespace-nowrap">
                            <StatusIndicator status={status} />
                          </td>

                          <td className="py-4 px-4 align-middle text-right whitespace-nowrap no-print">
                            <div className="inline-flex items-center gap-2">
                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => onEditRw(rw.rwId)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#1E3A8A] text-white rounded hover:bg-[#172E6E] transition-colors cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3" />
                                  <span>Edit / Update</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setExpandedId(isExpanded ? null : rw.rwId)}
                                aria-expanded={isExpanded}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-700 border border-stone-300 rounded hover:bg-stone-50 transition-colors cursor-pointer"
                              >
                                <span>9 Berkas</span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-[#FBF9F5]">
                            <td colSpan={6} className="px-5 py-5 border-t border-stone-200">
                              <div className="space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
                                  <span>
                                    Ketua Panitia RW:{' '}
                                    <strong className="text-stone-900">
                                      {rw.committeeChair || 'Belum diinput'}
                                    </strong>
                                    {isAdmin && rw.privateData?.committeePhone && (
                                      <>
                                        {' '}
                                        · HP Panitia:{' '}
                                        <span className="font-mono text-stone-900">
                                          {rw.privateData.committeePhone}
                                        </span>
                                      </>
                                    )}
                                  </span>
                                  {rw.berkasNotes && (
                                    <span>Catatan: {rw.berkasNotes}</span>
                                  )}
                                </div>
                                <div className="grid grid-cols-3 gap-2.5">
                                  {CHECKLIST_ITEMS.map((item, i) => {
                                    const ok = Boolean(rw.checklist[item.key]);
                                    return (
                                      <div
                                        key={item.key}
                                        className="flex items-center justify-between gap-2 bg-white border border-stone-200 rounded px-3 py-2"
                                      >
                                        <span className="text-xs text-stone-800 leading-snug">
                                          <span className="font-mono text-stone-400 mr-1.5">
                                            0{i + 1}.
                                          </span>
                                          {item.label}
                                        </span>
                                        <span
                                          className={`text-[11px] font-semibold shrink-0 ${
                                            ok ? 'text-emerald-800' : 'text-stone-400'
                                          }`}
                                        >
                                          {ok ? 'Ada' : 'Belum'}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-4">
          {filtered.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-lg p-6 text-center text-sm text-stone-500">
              Tidak ada data RW yang sesuai dengan filter pencarian Anda.
            </div>
          ) : (
            filtered.map((rw) => {
              const completed = countChecklistCompleted(rw.checklist);
              const status = normalizeBerkasStatus(rw.berkasStatus);
              const isExpanded = expandedId === rw.rwId;

              return (
                <article
                  key={rw.rwId}
                  className="bg-white border border-stone-200 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-stone-100 pb-2.5">
                    <div>
                      <p className="font-mono font-semibold text-base text-stone-900 tabular-nums">
                        {rw.rwLabel}
                      </p>
                      <p className="text-xs text-stone-500">
                        {getKadusLabel(rw.dusun)} · {rw.dusun} · {rw.selectionMethod}
                      </p>
                    </div>
                    <StatusIndicator status={status} />
                  </div>

                  <dl className="space-y-1.5 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-stone-500">Ketua RW Terpilih</dt>
                      <dd className="font-medium text-stone-900 text-right">
                        {rw.electedName || 'Belum ditetapkan'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-stone-500">RT Terpilih</dt>
                      <dd className="font-medium text-stone-800 text-right">
                        {rw.electedRtName || 'Belum diinput'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-stone-500">Tgl. Pemilihan</dt>
                      <dd className="font-mono text-stone-700 tabular-nums">
                        {rw.electionDate || 'Belum diisi'}
                      </dd>
                    </div>
                    <div className="flex justify-between items-center gap-3 pt-1">
                      <dt className="text-stone-500">Skor Berkas</dt>
                      <dd className="font-mono font-semibold text-stone-900 tabular-nums">
                        {completed}/{CHECKLIST_ITEMS.length} Berkas
                      </dd>
                    </div>
                  </dl>

                  <div className="flex items-center gap-2 pt-2 border-t border-stone-100 no-print">
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onEditRw(rw.rwId)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#1E3A8A] text-white rounded cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit / Update</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : rw.rwId)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-700 border border-stone-300 rounded cursor-pointer"
                    >
                      <span>{isExpanded ? 'Tutup Berkas' : 'Rincian 9 Berkas'}</span>
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="pt-2 space-y-1.5">
                      {CHECKLIST_ITEMS.map((item, i) => {
                        const ok = Boolean(rw.checklist[item.key]);
                        return (
                          <div
                            key={item.key}
                            className="flex items-center justify-between text-xs py-1 border-b border-stone-100 last:border-0"
                          >
                            <span className="text-stone-700">
                              {i + 1}. {item.label}
                            </span>
                            <span
                              className={`font-semibold shrink-0 ml-2 ${
                                ok ? 'text-emerald-800' : 'text-stone-400'
                              }`}
                            >
                              {ok ? 'Ada' : 'Belum'}
                            </span>
                          </div>
                        );
                      })}
                      {rw.berkasNotes && (
                        <p className="text-xs text-stone-600 pt-1">
                          Catatan: {rw.berkasNotes}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
