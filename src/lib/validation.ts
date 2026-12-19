import type {
  BerkasStatus,
  CommitteeChecklist,
  DusunName,
  ElectedTermStatus,
  RwPrivateRecord,
  RwPublicRecord,
  SelectionMethod,
  SiteSettings,
} from '../types/election';

export const BLUEPRINT_LIMITS = {
  heroTitleMin: 3,
  heroTitleMax: 160,
  heroSubtitleMin: 3,
  heroSubtitleMax: 400,
  electionPeriodMin: 3,
  electionPeriodMax: 80,
  importantNoticeTitleMin: 3,
  importantNoticeTitleMax: 160,
  importantNoticeBodyMin: 3,
  importantNoticeBodyMax: 2000,
  tickerTextMax: 500,
  kadesNameMin: 2,
  kadesNameMax: 120,
  kadesTitleMin: 2,
  kadesTitleMax: 120,
  kadesMessageMin: 3,
  kadesMessageMax: 2000,
  kadesPhotoUrlMax: 400000,
  rwIdPattern: /^rw-(00[1-9]|01[0-3])$/,
  rwNumberPattern: /^(00[1-9]|01[0-3])$/,
  committeeChairMax: 120,
  submissionDateMax: 40,
  electionDateMax: 40,
  berkasNotesMax: 500,
  electedNameMax: 120,
  electedRtNameMax: 160,
  maskedNikMax: 30,
  publicAddressAreaMax: 160,
  nikPattern: /^$|^[0-9]{16}$/,
  fullAddressMax: 300,
  whatsappPattern: /^$|^[0-9+\-\s]{8,20}$/,
  whatsappMax: 25,
};

export const CHECKLIST_ITEMS: Array<{
  key: keyof CommitteeChecklist;
  label: string;
  description: string;
}> = [
  {
    key: 'ktpKk',
    label: 'Fotokopi KTP & KK',
    description: 'Identitas kependudukan sah domisili wilayah RW Desa Karanggan.',
  },
  {
    key: 'ijazahTerakhir',
    label: 'Fotokopi Ijazah Terakhir',
    description: 'Bukti pendidikan terakhir bakal calon Ketua RW.',
  },
  {
    key: 'pasFoto',
    label: 'Pas Foto 4x6',
    description: 'Pas foto terbaru ukuran 4x6 latar belakang resmi.',
  },
  {
    key: 'suratPernyataan',
    label: 'Surat Pernyataan Bersedia Menjadi Ketua RW',
    description: 'Surat kesanggupan & pakta integritas bermeterai.',
  },
  {
    key: 'skPanitia',
    label: 'SK Panitia Pemilihan RW',
    description: 'Surat Keputusan pembentukan tim panitia pemilihan tingkat RW.',
  },
  {
    key: 'daftarPemilihTetap',
    label: 'Rekap Daftar Pemilih (DPT / KK)',
    description: 'Data pemilih tetap atau perwakilan kepala keluarga.',
  },
  {
    key: 'beritaAcara',
    label: 'Berita Acara Pemilihan',
    description: 'Dokumen resmi pelaksanaan Demokrasi atau Aklamasi.',
  },
  {
    key: 'daftarHadir',
    label: 'Daftar Hadir Pemilih',
    description: 'Lembar presensi warga dan tokoh masyarakat saat pemilihan.',
  },
  {
    key: 'hasilPerhitungan',
    label: 'Rekapitulasi Hasil & Penetapan',
    description: 'Berita acara penghitungan suara atau kesepakatan mufakat.',
  },
];

export function normalizeBerkasStatus(
  status: string | undefined,
): BerkasStatus {
  if (status === 'Lengkap') return 'Lengkap';
  if (status === 'Menunggu Verifikasi') return 'Menunggu Verifikasi';
  if (status === 'Proses' || status === 'Belum Lengkap') return 'Belum Lengkap';
  return 'Belum Proses';
}

export function normalizeChecklist(
  partial: Partial<CommitteeChecklist> | undefined,
): CommitteeChecklist {
  return {
    ktpKk: Boolean(partial?.ktpKk),
    ijazahTerakhir: Boolean(partial?.ijazahTerakhir),
    pasFoto: Boolean(partial?.pasFoto),
    suratPernyataan: Boolean(partial?.suratPernyataan),
    skPanitia: Boolean(partial?.skPanitia),
    daftarPemilihTetap: Boolean(partial?.daftarPemilihTetap),
    beritaAcara: Boolean(partial?.beritaAcara),
    daftarHadir: Boolean(partial?.daftarHadir),
    hasilPerhitungan: Boolean(partial?.hasilPerhitungan),
  };
}

export function countChecklistCompleted(checklist: Partial<CommitteeChecklist>): number {
  const norm = normalizeChecklist(checklist);
  return CHECKLIST_ITEMS.reduce((sum, item) => (norm[item.key] ? sum + 1 : sum), 0);
}

export function deriveBerkasStatus(checklist: Partial<CommitteeChecklist>): BerkasStatus {
  const completed = countChecklistCompleted(checklist);
  if (completed === CHECKLIST_ITEMS.length) return 'Lengkap';
  if (completed > 0) return 'Belum Lengkap';
  return 'Belum Proses';
}

export function maskNik(nik: string): string {
  const clean = nik.replace(/\D/g, '');
  if (!clean) return '';
  if (clean.length < 8) return '••••••••';
  return `${clean.slice(0, 4)}••••••••${clean.slice(-4)}`;
}

export function formatWhatsappHref(wa: string): string {
  const digits = wa.replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `https://wa.me/62${digits.slice(1)}`;
  }
  return `https://wa.me/${digits}`;
}

export function validateSiteSettingsInput(input: SiteSettings): {
  valid: boolean;
  errors: string[];
  sanitized: Omit<SiteSettings, 'updatedAt' | 'updatedBy'>;
} {
  const errors: string[] = [];
  const heroTitle = input.heroTitle.trim().slice(0, BLUEPRINT_LIMITS.heroTitleMax);
  const heroSubtitle = input.heroSubtitle.trim().slice(0, BLUEPRINT_LIMITS.heroSubtitleMax);
  const electionPeriod = input.electionPeriod.trim().slice(0, BLUEPRINT_LIMITS.electionPeriodMax);
  const importantNoticeTitle = input.importantNoticeTitle
    .trim()
    .slice(0, BLUEPRINT_LIMITS.importantNoticeTitleMax);
  const importantNoticeBody = input.importantNoticeBody
    .trim()
    .slice(0, BLUEPRINT_LIMITS.importantNoticeBodyMax);
  const tickerText = (input.tickerText || '').trim().slice(0, BLUEPRINT_LIMITS.tickerTextMax);
  const kadesName = input.kadesName.trim().slice(0, BLUEPRINT_LIMITS.kadesNameMax);
  const kadesTitle = input.kadesTitle.trim().slice(0, BLUEPRINT_LIMITS.kadesTitleMax);
  const kadesMessage = input.kadesMessage.trim().slice(0, BLUEPRINT_LIMITS.kadesMessageMax);
  const kadesPhotoUrl = input.kadesPhotoUrl.trim();

  if (heroTitle.length < BLUEPRINT_LIMITS.heroTitleMin) {
    errors.push('Judul utama minimal 3 karakter.');
  }
  if (heroSubtitle.length < BLUEPRINT_LIMITS.heroSubtitleMin) {
    errors.push('Subjudul portal minimal 3 karakter.');
  }
  if (electionPeriod.length < BLUEPRINT_LIMITS.electionPeriodMin) {
    errors.push('Periode pemilihan minimal 3 karakter.');
  }
  if (importantNoticeTitle.length < BLUEPRINT_LIMITS.importantNoticeTitleMin) {
    errors.push('Judul pengumuman penting minimal 3 karakter.');
  }
  if (importantNoticeBody.length < BLUEPRINT_LIMITS.importantNoticeBodyMin) {
    errors.push('Isi pengumuman penting minimal 3 karakter.');
  }
  if (kadesName.length < BLUEPRINT_LIMITS.kadesNameMin) {
    errors.push('Nama Kepala Desa minimal 2 karakter.');
  }
  if (kadesTitle.length < BLUEPRINT_LIMITS.kadesTitleMin) {
    errors.push('Jabatan Kepala Desa minimal 2 karakter.');
  }
  if (kadesMessage.length < BLUEPRINT_LIMITS.kadesMessageMin) {
    errors.push('Sambutan Kepala Desa minimal 3 karakter.');
  }
  if (kadesPhotoUrl.length > BLUEPRINT_LIMITS.kadesPhotoUrlMax) {
    errors.push('Ukuran foto terlalu besar untuk disimpan (maksimal 400 KB).');
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized: {
      heroTitle,
      heroSubtitle,
      electionPeriod,
      importantNoticeTitle,
      importantNoticeBody,
      tickerText,
      kadesName,
      kadesTitle,
      kadesMessage,
      kadesPhotoUrl,
    },
  };
}

export function validateRwInput(
  pub: RwPublicRecord,
  priv: RwPrivateRecord,
): {
  valid: boolean;
  errors: string[];
  sanitizedPublic: Omit<RwPublicRecord, 'updatedAt' | 'updatedBy'>;
  sanitizedPrivate: Omit<RwPrivateRecord, 'updatedAt' | 'updatedBy'>;
} {
  const errors: string[] = [];

  const rwId = pub.rwId.trim();
  const rwNumber = pub.rwNumber.trim();
  const rwLabel = pub.rwLabel.trim().slice(0, 20);
  const dusun: DusunName = pub.dusun;
  const selectionMethod: SelectionMethod = pub.selectionMethod;
  const committeeChair = pub.committeeChair.trim().slice(0, BLUEPRINT_LIMITS.committeeChairMax);
  const submissionDate = pub.submissionDate.trim().slice(0, BLUEPRINT_LIMITS.submissionDateMax);
  const electionDate = (pub.electionDate || '').trim().slice(0, BLUEPRINT_LIMITS.electionDateMax);
  const berkasNotes = pub.berkasNotes.trim().slice(0, BLUEPRINT_LIMITS.berkasNotesMax);
  const electedName = pub.electedName.trim().slice(0, BLUEPRINT_LIMITS.electedNameMax);
  const electedRtName = (pub.electedRtName || '').trim().slice(0, BLUEPRINT_LIMITS.electedRtNameMax);
  const electedTermStatus: ElectedTermStatus = pub.electedTermStatus;
  const publicAddressArea = pub.publicAddressArea
    .trim()
    .slice(0, BLUEPRINT_LIMITS.publicAddressAreaMax);

  const cleanNik = priv.nik.replace(/\s+/g, '').trim();
  const fullAddress = priv.fullAddress.trim().slice(0, BLUEPRINT_LIMITS.fullAddressMax);
  const whatsapp = priv.whatsapp.trim().slice(0, BLUEPRINT_LIMITS.whatsappMax);
  const committeePhone = (priv.committeePhone || '').trim().slice(0, BLUEPRINT_LIMITS.whatsappMax);

  if (!BLUEPRINT_LIMITS.rwIdPattern.test(rwId)) {
    errors.push('ID RW tidak valid (harus rw-001 s.d. rw-013).');
  }
  if (!BLUEPRINT_LIMITS.rwNumberPattern.test(rwNumber)) {
    errors.push('Nomor RW tidak valid.');
  }
  if (!BLUEPRINT_LIMITS.nikPattern.test(cleanNik)) {
    errors.push('NIK harus kosong atau tepat 16 digit angka.');
  }
  if (!BLUEPRINT_LIMITS.whatsappPattern.test(whatsapp)) {
    errors.push('No. WhatsApp harus kosong atau berisi 8–20 karakter angka/+/spasi/-.');
  }
  if (!BLUEPRINT_LIMITS.whatsappPattern.test(committeePhone)) {
    errors.push('No. HP Panitia RW harus kosong atau berisi 8–20 karakter angka/+/spasi/-.');
  }

  const checklist = normalizeChecklist(pub.checklist);
  const berkasStatus = normalizeBerkasStatus(pub.berkasStatus);

  return {
    valid: errors.length === 0,
    errors,
    sanitizedPublic: {
      rwId,
      rwNumber,
      rwLabel,
      dusun,
      selectionMethod,
      committeeChair,
      submissionDate,
      electionDate,
      checklist,
      berkasStatus,
      berkasNotes,
      electedName,
      electedRtName,
      electedTermStatus,
      maskedNik: maskNik(cleanNik),
      publicAddressArea,
    },
    sanitizedPrivate: {
      rwId,
      nik: cleanNik,
      fullAddress,
      whatsapp,
      committeePhone,
    },
  };
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const maxWidth = 640;
        const maxHeight = 800;
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Gagal memproses kanvas gambar.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 320000 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > BLUEPRINT_LIMITS.kadesPhotoUrlMax) {
          reject(new Error('Ukuran gambar tetap terlalu besar setelah kompresi.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

// SHA-256 verification helper so raw password is never stored in plain UI text
export const ADMIN_LOCAL_USERNAME = 'admin';
const ADMIN_PASS_SHA256 =
  'e13e2b69410e661c4ae0f424fcf568d8fc5f26b73e89f6ee9901bb7aa7db573e';

export async function verifyLocalAdminCredentials(
  username: string,
  password: string,
): Promise<boolean> {
  if (username.trim().toLowerCase() !== ADMIN_LOCAL_USERNAME) {
    return false;
  }
  const encoded = new TextEncoder().encode(password);
  const digestBuffer = await crypto.subtle.digest('SHA-256', encoded);
  const hashHex = Array.from(new Uint8Array(digestBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return hashHex === ADMIN_PASS_SHA256;
}
