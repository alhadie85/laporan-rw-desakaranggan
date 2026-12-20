import { Download, FileText } from 'lucide-react';
import { useState } from 'react';
import { PANDUAN_PERSYARATAN } from '../lib/defaultData';
import {
  downloadStandaloneIndexHtml,
  downloadTemplateFormulir,
} from '../lib/exportHtml';
import type { RwCombinedRecord, SiteSettings } from '../types/election';

interface PanduanSectionProps {
  settings: SiteSettings;
  rwRecords: RwCombinedRecord[];
  isAdmin: boolean;
}

const TEMPLATES = [
  {
    title: 'Surat Pernyataan Bersedia Menjadi Ketua RW',
    filename: 'formulir-surat-pernyataan-ketua-rw.html',
    content: `Yang bertanda tangan di bawah ini:

Nama Lengkap       : ....................................................
NIK                : ....................................................
Tempat / Tgl Lahir : ....................................................
Alamat Lengkap     : ....................................................
RW / Dusun         : RW ... / Dusun ... Desa Karanggan
No. HP / WhatsApp  : ....................................................

Dengan ini menyatakan dengan sesungguhnya bahwa saya BERSEDIA dipilih menjadi Ketua RW ...... Periode 2027–2030 di wilayah Desa Karanggan, Kecamatan Gunung Putri, Kabupaten Bogor, serta sanggup mematuhi tata tertib pemilihan yang berlaku.

Demikian surat pernyataan ini saya buat dengan sadar dan penuh tanggung jawab.

Karanggan, ........................ 2026
Yang membuat pernyataan,


(Meterai Rp10.000)

(........................................)`,
  },
  {
    title: 'Template Berita Acara Pemilihan Ketua RW',
    filename: 'template-berita-acara-pemilihan-rw.html',
    content: `Pada hari ini ................ tanggal ...... bulan ................ tahun 2026, telah dilaksanakan Pemilihan Ketua RW ...... (Dusun ......) Desa Karanggan, Kecamatan Gunung Putri, Kabupaten Bogor.

Metode Pemilihan : [  ] Demokrasi (Pemungutan Suara)   [  ] Aklamasi (Musyawarah Mufakat)
Jumlah DPT / KK  : ............ pemilih
Jumlah Hadir     : ............ pemilih

Berdasarkan hasil musyawarah / penghitungan suara yang sah, menetapkan:
Nama Ketua RW Terpilih : ....................................................
Total Perolehan Suara  : ............ suara

Demikian Berita Acara ini dibuat untuk dipergunakan sebagaimana mestinya.

Mengetahui,                                      Karanggan, .................... 2026
Babinsa / Bhabinkamtibmas,                       Ketua Panitia Pemilihan RW ......,


(........................................)       (........................................)`,
  },
  {
    title: 'Template Daftar Hadir Pemilih',
    filename: 'template-daftar-hadir-pemilih-rw.html',
    content: `Kegiatan : Pemilihan Ketua RW ...... (Dusun ......) Periode 2027–2030
Hari/Tgl : ................................. 2026
Tempat   : .................................

No | Nama Lengkap Pemilih        | Alamat / Blok      | Tanda Tangan
---+-----------------------------+--------------------+---------------
 1 |                             |                    |
 2 |                             |                    |
 3 |                             |                    |
 4 |                             |                    |
 5 |                             |                    |
 6 |                             |                    |
 7 |                             |                    |
 8 |                             |                    |
 9 |                             |                    |
10 |                             |                    |

Ketua Panitia Pemilihan RW ......,


(........................................)`,
  },
];

export function PanduanSection({ settings, rwRecords, isAdmin }: PanduanSectionProps) {
  const [exporting, setExporting] = useState(false);

  async function handleExportFullHtml() {
    setExporting(true);
    try {
      await downloadStandaloneIndexHtml(settings, rwRecords, isAdmin);
    } finally {
      setExporting(false);
    }
  }

  return (
    <section id="panduan" className="py-14 border-b border-stone-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono tracking-wider text-stone-500">
              Acuan Resmi Panitia RW
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
              Panduan &amp; Daftar Persyaratan Berkas
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Daftar persyaratan utama dan kelengkapan berkas serah terima dari panitia
              pemilihan tingkat RW ke Sekretariat Desa Karanggan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleExportFullHtml()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1E3A8A] text-white rounded-md hover:bg-[#172E6E] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exporting ? 'Menyiapkan index.html...' : 'Unduh index.html (+ Login Admin)'}</span>
            </button>
            <a
              href="/karanggan-index.html"
              download="index.html"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-stone-900 text-white rounded-md hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Template index.html</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PANDUAN_PERSYARATAN.map((req) => (
            <div
              key={req.no}
              className="bg-[#FBF9F5] border border-stone-200 rounded-lg p-5 space-y-2"
            >
              <span className="font-mono text-xs text-[#1E3A8A] tabular-nums">{req.no}.</span>
              <h3 className="font-serif text-base font-semibold text-stone-900">{req.title}</h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{req.detail}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#FBF9F5] border border-stone-200 rounded-lg p-5 sm:p-6 space-y-4 no-print">
          <div className="space-y-1">
            <h3 className="font-serif text-lg font-semibold text-stone-900">
              Unduh Formulir &amp; Template Administrasi
            </h3>
            <p className="text-xs text-stone-600">
              Setiap formulir dapat langsung dicetak atau disimpan sebagai PDF melalui browser.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.filename}
                type="button"
                onClick={() =>
                  downloadTemplateFormulir(tpl.title, tpl.content, tpl.filename)
                }
                className="flex items-center justify-between gap-3 px-4 py-3 text-left bg-white border border-stone-300 rounded-md hover:border-[#1E3A8A] hover:bg-stone-50 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-[#1E3A8A] shrink-0" />
                  <span className="text-xs font-medium text-stone-800 leading-snug">
                    {tpl.title}
                  </span>
                </span>
                <Download className="w-3.5 h-3.5 text-stone-500 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
