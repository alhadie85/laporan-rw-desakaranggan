import { CheckCircle2, Save, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  CHECKLIST_ITEMS,
  countChecklistCompleted,
  deriveBerkasStatus,
  normalizeBerkasStatus,
  normalizeChecklist,
} from '../lib/validation';
import type {
  BerkasStatus,
  CommitteeChecklist,
  ElectedTermStatus,
  RwCombinedRecord,
  RwPrivateRecord,
  RwPublicRecord,
  SelectionMethod,
} from '../types/election';

interface RwEditModalProps {
  isOpen: boolean;
  rwRecord: RwCombinedRecord | null;
  onClose: () => void;
  onSave: (pub: RwPublicRecord, priv: RwPrivateRecord) => Promise<void>;
}

export function RwEditModal({ isOpen, rwRecord, onClose, onSave }: RwEditModalProps) {
  const [pubForm, setPubForm] = useState<RwPublicRecord | null>(null);
  const [privForm, setPrivForm] = useState<RwPrivateRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && rwRecord) {
      const { privateData, isPersisted: _p, ...rest } = rwRecord;
      setPubForm({
        ...rest,
        checklist: normalizeChecklist(rest.checklist),
        berkasStatus: normalizeBerkasStatus(rest.berkasStatus),
        electionDate: rest.electionDate || '',
        electedRtName: rest.electedRtName || '',
      });
      setPrivForm({
        rwId: rwRecord.rwId,
        nik: privateData?.nik || '',
        fullAddress: privateData?.fullAddress || '',
        whatsapp: privateData?.whatsapp || '',
        committeePhone: privateData?.committeePhone || '',
      });
      setErrorMsg(null);
    }
  }, [isOpen, rwRecord]);

  if (!isOpen || !pubForm || !privForm) return null;

  const doneCount = countChecklistCompleted(pubForm.checklist);

  function toggleItem(key: keyof CommitteeChecklist) {
    if (!pubForm) return;
    const nextChecklist = {
      ...pubForm.checklist,
      [key]: !pubForm.checklist[key],
    };
    setPubForm({
      ...pubForm,
      checklist: nextChecklist,
      berkasStatus: deriveBerkasStatus(nextChecklist),
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!pubForm || !privForm) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      await onSave(pubForm, privForm);
      onClose();
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Gagal menyimpan data RW.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rw-edit-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] bg-[#FBF9F5] border border-stone-200 rounded-lg shadow-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-white border-b border-stone-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-mono text-stone-500">
              Form Update Admin · {pubForm.dusun}
            </p>
            <h2 id="rw-edit-modal-title" className="font-serif text-xl font-semibold text-stone-900">
              Kelola Data &amp; 9 Berkas — {pubForm.rwLabel}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form update RW"
            className="p-2 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {errorMsg && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md p-3">
              {errorMsg}
            </p>
          )}

          {/* Data Ketua RW & RT Terpilih */}
          <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
            <h3 className="font-serif text-base font-semibold text-stone-900 border-b border-stone-100 pb-2">
              Data Ketua RW Terpilih &amp; RT Terpilih
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Nama Ketua RW Terpilih
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={pubForm.electedName}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, electedName: e.target.value })
                  }
                  placeholder="Nama lengkap Ketua RW"
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Nama RT Terpilih
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={pubForm.electedRtName}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, electedRtName: e.target.value })
                  }
                  placeholder="Contoh: RT 01 Bpk. Ahmad, RT 02 Bpk. Budi"
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Status Penetapan
                </label>
                <select
                  value={pubForm.electedTermStatus}
                  onChange={(e) =>
                    setPubForm({
                      ...pubForm,
                      electedTermStatus: e.target.value as ElectedTermStatus,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                >
                  <option value="Menunggu Penetapan">Menunggu Penetapan</option>
                  <option value="Terpilih">Terpilih</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  NIK (16 Digit — Privat Admin)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={16}
                  value={privForm.nik}
                  onChange={(e) =>
                    setPrivForm({ ...privForm, nik: e.target.value.replace(/\D/g, '') })
                  }
                  placeholder="16 digit NIK"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  No. WhatsApp Ketua RW (Privat Admin)
                </label>
                <input
                  type="text"
                  maxLength={25}
                  value={privForm.whatsapp}
                  onChange={(e) =>
                    setPrivForm({ ...privForm, whatsapp: e.target.value })
                  }
                  placeholder="08xxxxxxxxxx"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Wilayah / Kampung Publik
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={pubForm.publicAddressArea}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, publicAddressArea: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Alamat Lengkap Ketua RW (Privat Admin)
              </label>
              <input
                type="text"
                maxLength={300}
                value={privForm.fullAddress}
                onChange={(e) =>
                  setPrivForm({ ...privForm, fullAddress: e.target.value })
                }
                placeholder="Alamat domisili lengkap"
                className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
              />
            </div>
          </div>

          {/* Data Panitia & Jadwal */}
          <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
            <h3 className="font-serif text-base font-semibold text-stone-900 border-b border-stone-100 pb-2">
              Panitia RW, Tanggal Pemilihan &amp; Status Verifikasi
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Nama Ketua Panitia RW
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={pubForm.committeeChair}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, committeeChair: e.target.value })
                  }
                  placeholder="Nama ketua panitia tingkat RW"
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Nomor HP Panitia RW
                </label>
                <input
                  type="text"
                  maxLength={25}
                  value={privForm.committeePhone}
                  onChange={(e) =>
                    setPrivForm({ ...privForm, committeePhone: e.target.value })
                  }
                  placeholder="08xxxxxxxxxx"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Metode Pemilihan
                </label>
                <select
                  value={pubForm.selectionMethod}
                  onChange={(e) =>
                    setPubForm({
                      ...pubForm,
                      selectionMethod: e.target.value as SelectionMethod,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                >
                  <option value="Belum Ditentukan">Belum Ditentukan</option>
                  <option value="Demokrasi">Demokrasi (Pemungutan Suara)</option>
                  <option value="Aklamasi">Aklamasi (Musyawarah Mufakat)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Tanggal Pemilihan
                </label>
                <input
                  type="date"
                  value={pubForm.electionDate}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, electionDate: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Tanggal Penyerahan Berkas
                </label>
                <input
                  type="date"
                  value={pubForm.submissionDate}
                  onChange={(e) =>
                    setPubForm({ ...pubForm, submissionDate: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-stone-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Status Verifikasi Berkas
                </label>
                <select
                  value={normalizeBerkasStatus(pubForm.berkasStatus)}
                  onChange={(e) =>
                    setPubForm({
                      ...pubForm,
                      berkasStatus: e.target.value as BerkasStatus,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
                >
                  <option value="Belum Proses">Belum Proses</option>
                  <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                  <option value="Belum Lengkap">Belum Lengkap</option>
                  <option value="Lengkap">Lengkap</option>
                </select>
              </div>
            </div>
          </div>

          {/* Checklist 9 Berkas Wajib */}
          <div className="bg-white border border-stone-200 rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h3 className="font-serif text-base font-semibold text-stone-900">
                Checklist 9 Berkas Wajib
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#1E3A8A] tabular-nums">
                <CheckCircle2 className="w-4 h-4" />
                <span>{doneCount}/9 Lengkap</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {CHECKLIST_ITEMS.map((item, idx) => (
                <label
                  key={item.key}
                  className="flex items-start gap-2.5 p-2.5 border border-stone-200 rounded-md hover:bg-[#FBF9F5] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(pubForm.checklist[item.key])}
                    onChange={() => toggleItem(item.key)}
                    className="mt-0.5 h-4 w-4 accent-[#1E3A8A]"
                  />
                  <div>
                    <p className="text-xs font-medium text-stone-900 leading-snug">
                      0{idx + 1}. {item.label}
                    </p>
                    <p className="text-[11px] text-stone-500 mt-0.5 leading-snug">
                      {item.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">
                Catatan Verifikasi / Kekurangan Berkas
              </label>
              <textarea
                rows={2}
                maxLength={500}
                value={pubForm.berkasNotes}
                onChange={(e) =>
                  setPubForm({ ...pubForm, berkasNotes: e.target.value })
                }
                placeholder="Catatan pemeriksaan oleh Kasi Pemerintahan / Panitia Desa..."
                className="w-full px-3 py-2 text-sm bg-white border border-stone-300 rounded-md"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium bg-white text-stone-700 border border-stone-300 rounded-md hover:bg-stone-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : `Simpan ${pubForm.rwLabel}`}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
