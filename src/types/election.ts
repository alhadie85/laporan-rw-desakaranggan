export type DusunName = 'Dusun 1' | 'Dusun 2' | 'Dusun 3';

export type SelectionMethod = 'Demokrasi' | 'Aklamasi' | 'Belum Ditentukan';

export type BerkasStatus =
  | 'Lengkap'
  | 'Belum Lengkap'
  | 'Menunggu Verifikasi'
  | 'Belum Proses';

export type ElectedTermStatus = 'Terpilih' | 'Menunggu Penetapan';

export interface CommitteeChecklist {
  ktpKk: boolean;
  ijazahTerakhir: boolean;
  pasFoto: boolean;
  suratPernyataan: boolean;
  skPanitia: boolean;
  daftarPemilihTetap: boolean;
  beritaAcara: boolean;
  daftarHadir: boolean;
  hasilPerhitungan: boolean;
}

export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  electionPeriod: string;
  importantNoticeTitle: string;
  importantNoticeBody: string;
  tickerText: string;
  kadesName: string;
  kadesTitle: string;
  kadesMessage: string;
  kadesPhotoUrl: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface RwPublicRecord {
  rwId: string;
  rwNumber: string;
  rwLabel: string;
  dusun: DusunName;
  selectionMethod: SelectionMethod;
  committeeChair: string;
  submissionDate: string;
  electionDate: string;
  checklist: CommitteeChecklist;
  berkasStatus: BerkasStatus | 'Proses' | 'Belum Masuk';
  berkasNotes: string;
  electedName: string;
  electedRtName: string;
  electedTermStatus: ElectedTermStatus;
  maskedNik: string;
  publicAddressArea: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface RwPrivateRecord {
  rwId: string;
  nik: string;
  fullAddress: string;
  whatsapp: string;
  committeePhone: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface RwCombinedRecord extends RwPublicRecord {
  privateData?: RwPrivateRecord;
  isPersisted?: boolean;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin';
  createdAt?: unknown;
}
