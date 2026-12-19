import type {
  DusunName,
  RwCombinedRecord,
  RwPrivateRecord,
  RwPublicRecord,
  SiteSettings,
} from '../types/election';
import { normalizeBerkasStatus, normalizeChecklist } from './validation';

export const DEFAULT_KADES_PHOTO_URL = '/src/assets/images/kepala_desa_karanggan_asdi.jpg';
export const HERO_BALAI_DESA_URL = '/src/assets/images/desa_karanggan_hero_1797345774051.jpg';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroTitle: 'Pemilihan Ketua RW Se-Desa Karanggan Periode 2026–2031',
  heroSubtitle:
    'Portal resmi transparansi kelengkapan 9 berkas tim panitia pemilihan (Demokrasi & Aklamasi) serta penetapan Ketua RW dan RT terpilih di wilayah Dusun 1, Dusun 2, dan Dusun 3 (RW 001–RW 013).',
  electionPeriod: 'Periode 2026–2031',
  importantNoticeTitle: 'Pengumuman Resmi Penyerahan Berkas Tim Panitia Pemilihan RW',
  importantNoticeBody:
    'Seluruh Tim Panitia Pemilihan Ketua RW dari RW 001 hingga RW 013 di wilayah Kedusunan 1, Kedusunan 2, dan Kedusunan 3 dimohon menyerahkan kelengkapan 9 berkas administrasi hasil pemilihan (baik Demokrasi maupun Aklamasi) kepada Seksi Verifikasi Berkas (Kasi Pemerintahan) di Kantor Pemerintah Desa Karanggan.',
  tickerText:
    'Pengumuman Resmi Pemerintah Desa Karanggan, Kec. Gunung Putri, Kab. Bogor: Pemilihan Ketua RW Periode 2026–2031 dilaksanakan serentak di 13 RW (Kadus 1, 2, dan 3). Seluruh Panitia RW wajib melengkapi 9 berkas administrasi ke Sekretariat Desa pada jam pelayanan Senin–Jumat, 08.00–16.00 WIB.',
  kadesName: 'ASDI, S.E.',
  kadesTitle: 'Kepala Desa Karanggan',
  kadesMessage:
    'Assalamu’alaikum Warahmatullahi Wabarakatuh. Pemilihan Ketua RW merupakan wujud nyata kedaulatan, demokrasi, dan gotong royong warga di tingkat lingkungan. Saya mengajak seluruh warga Desa Karanggan di Dusun 1, Dusun 2, dan Dusun 3 untuk berpartisipasi secara tertib, jujur, dan adil demi terwujudnya kepemimpinan lingkungan yang amanah dan melayani.',
  kadesPhotoUrl: DEFAULT_KADES_PHOTO_URL,
};

export const DUSUN_GROUPS: Array<{
  dusun: DusunName;
  kadusLabel: string;
  rangeLabel: string;
  rwNumbers: string[];
}> = [
  {
    dusun: 'Dusun 1',
    kadusLabel: 'Kadus 1',
    rangeLabel: 'RW 001 – RW 005',
    rwNumbers: ['001', '002', '003', '004', '005'],
  },
  {
    dusun: 'Dusun 2',
    kadusLabel: 'Kadus 2',
    rangeLabel: 'RW 006 – RW 008',
    rwNumbers: ['006', '007', '008'],
  },
  {
    dusun: 'Dusun 3',
    kadusLabel: 'Kadus 3',
    rangeLabel: 'RW 009 – RW 013',
    rwNumbers: ['009', '010', '011', '012', '013'],
  },
];

export const COMMITTEE_STRUCTURE = [
  {
    group: 'Pembina / Penanggung Jawab',
    members: [
      { role: 'Kepala Desa Karanggan', name: 'ASDI, S.E.', detail: 'Penanggung Jawab Umum Pelaksanaan' },
    ],
  },
  {
    group: 'Pengawas Pelaksanaan',
    members: [
      { role: 'BPD Desa Karanggan', name: 'Badan Permusyawaratan Desa', detail: 'Pengawasan Regulasi & Transparansi' },
      { role: 'Babinsa & Bhabinkamtibmas', name: 'TNI / Polri Mitra Desa', detail: 'Pengamanan & Ketertiban Wilayah' },
    ],
  },
  {
    group: 'Tim Panitia Inti Desa',
    members: [
      { role: 'Ketua Panitia', name: 'Panitia Tingkat Desa', detail: 'Koordinasi Penyelenggaraan 13 RW' },
      { role: 'Sekretaris', name: 'Sekretariat Panitia', detail: 'Administrasi & Arsip Berita Acara' },
      { role: 'Bendahara', name: 'Keuangan Panitia', detail: 'Pengelolaan Operasional Pemilihan' },
      { role: 'Seksi Verifikasi Berkas', name: 'Kasi Pemerintahan', detail: 'Pemeriksaan 9 Berkas Wajib Calon & Panitia' },
    ],
  },
  {
    group: 'Koordinator Wilayah',
    members: [
      { role: 'Koordinator Dusun 1', name: 'Kadus 1', detail: 'Membawahi RW 001 – RW 005' },
      { role: 'Koordinator Dusun 2', name: 'Kadus 2', detail: 'Membawahi RW 006 – RW 008' },
      { role: 'Koordinator Dusun 3', name: 'Kadus 3', detail: 'Membawahi RW 009 – RW 013' },
    ],
  },
];

export const ELECTION_TIMELINE = [
  {
    step: '01',
    title: 'Sosialisasi & Pembentukan Panitia',
    period: 'Tahap Persiapan',
    description:
      'Penyampaian tata tertib pemilihan Ketua RW Periode 2026–2031 kepada warga serta penerbitan SK Panitia di tingkat RW 001 hingga RW 013.',
  },
  {
    step: '02',
    title: 'Pengambilan & Pendaftaran Formulir Bakal Calon',
    period: 'Tahap Penjaringan',
    description:
      'Bakal calon Ketua RW mengambil formulir, melengkapi KTP, KK, Ijazah Terakhir, Pas Foto 4x6, serta Surat Pernyataan kesediaan.',
  },
  {
    step: '03',
    title: 'Verifikasi Kelengkapan Berkas Administrasi',
    period: 'Tahap Verifikasi',
    description:
      'Seksi Verifikasi Berkas (Kasi Pemerintahan) memeriksa kelengkapan 9 berkas wajib dari masing-masing panitia wilayah RW.',
  },
  {
    step: '04',
    title: 'Penetapan Calon Ketua RW',
    period: 'Tahap Penetapan',
    description:
      'Pengumuman resmi calon yang lolos verifikasi administrasi serta penetapan mekanisme Demokrasi (voting) atau Aklamasi (musyawarah).',
  },
  {
    step: '05',
    title: 'Pelaksanaan Pemungutan & Penghitungan Suara',
    period: 'Hari Pemilihan',
    description:
      'Pelaksanaan pemungutan suara/musyawarah mufakat yang tertib, jujur, dan adil disertai Daftar Hadir Pemilih dan Berita Acara Pemilihan.',
  },
  {
    step: '06',
    title: 'Pengesahan & Pelantikan Ketua RW Terpilih',
    period: 'Tahap Akhir',
    description:
      'Penerbitan Surat Keputusan Kepala Desa Karanggan dan pelantikan resmi Ketua RW terpilih periode 2026–2031.',
  },
];

export const PANDUAN_PERSYARATAN = [
  {
    no: '01',
    title: 'Fotokopi KTP & KK',
    detail: 'Melampirkan fotokopi KTP elektronik dan Kartu Keluarga domisili wilayah RW setempat yang masih berlaku.',
  },
  {
    no: '02',
    title: 'Fotokopi Ijazah Terakhir',
    detail: 'Salinan ijazah pendidikan terakhir yang jelas dan terbaca sebagai syarat administrasi pencalonan.',
  },
  {
    no: '03',
    title: 'Pas Foto 4x6',
    detail: 'Pas foto berwarna terbaru ukuran 4x6 cm (2 lembar) dengan pakaian rapi dan sopan.',
  },
  {
    no: '04',
    title: 'Surat Pernyataan Bersedia Menjadi Ketua RW',
    detail: 'Surat pernyataan bermeterai berisi kesanggupan mengabdi serta menjaga kerukunan warga.',
  },
  {
    no: '05',
    title: 'Berita Acara Pemilihan',
    detail: 'Ditandatangani oleh Ketua, Sekretaris Panitia RW, saksi, serta mengetahui Babinsa/Bhabinkamtibmas.',
  },
  {
    no: '06',
    title: 'Daftar Hadir Pemilih',
    detail: 'Rekapitulasi tanda tangan warga/kepala keluarga yang hadir pada pemungutan suara atau musyawarah aklamasi.',
  },
];

function createEmptyChecklist() {
  return {
    ktpKk: false,
    ijazahTerakhir: false,
    pasFoto: false,
    suratPernyataan: false,
    skPanitia: false,
    daftarPemilihTetap: false,
    beritaAcara: false,
    daftarHadir: false,
    hasilPerhitungan: false,
  };
}

export const DEFAULT_RW_PUBLIC_RECORDS: RwPublicRecord[] = DUSUN_GROUPS.flatMap((group) =>
  group.rwNumbers.map((num) => ({
    rwId: `rw-${num}`,
    rwNumber: num,
    rwLabel: `RW ${num}`,
    dusun: group.dusun,
    selectionMethod: 'Belum Ditentukan',
    committeeChair: '',
    submissionDate: '',
    electionDate: '',
    checklist: createEmptyChecklist(),
    berkasStatus: 'Belum Proses',
    berkasNotes: '',
    electedName: '',
    electedRtName: '',
    electedTermStatus: 'Menunggu Penetapan',
    maskedNik: '',
    publicAddressArea: `${group.dusun}, Desa Karanggan`,
  })),
);

export const DEFAULT_RW_PRIVATE_RECORDS: Record<string, RwPrivateRecord> = Object.fromEntries(
  DEFAULT_RW_PUBLIC_RECORDS.map((rw) => [
    rw.rwId,
    {
      rwId: rw.rwId,
      nik: '',
      fullAddress: '',
      whatsapp: '',
      committeePhone: '',
    },
  ]),
);

export function mergeRwRecords(
  publicDocs: RwPublicRecord[],
  privateMap: Record<string, RwPrivateRecord>,
  localOverrides?: {
    rwPublic?: Record<string, RwPublicRecord>;
    rwPrivate?: Record<string, RwPrivateRecord>;
  },
): RwCombinedRecord[] {
  const pubById = new Map(publicDocs.map((doc) => [doc.rwId, doc]));
  return DEFAULT_RW_PUBLIC_RECORDS.map((base) => {
    const remoteDoc = pubById.get(base.rwId);
    const localDoc = localOverrides?.rwPublic?.[base.rwId];
    const source = localDoc ?? remoteDoc ?? base;
    const priv = localOverrides?.rwPrivate?.[base.rwId] ?? privateMap[base.rwId] ?? {
      rwId: base.rwId,
      nik: '',
      fullAddress: '',
      whatsapp: '',
      committeePhone: '',
    };
    return {
      ...base,
      ...source,
      checklist: normalizeChecklist(source.checklist),
      berkasStatus: normalizeBerkasStatus(source.berkasStatus),
      electionDate: source.electionDate || '',
      electedRtName: source.electedRtName || '',
      privateData: {
        rwId: base.rwId,
        nik: priv.nik || '',
        fullAddress: priv.fullAddress || '',
        whatsapp: priv.whatsapp || '',
        committeePhone: priv.committeePhone || '',
      },
      isPersisted: Boolean(remoteDoc || localDoc),
    };
  });
}
