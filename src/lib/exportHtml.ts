import { DEFAULT_SITE_SETTINGS } from './defaultData';
import { normalizeChecklist } from './validation';
import type { RwCombinedRecord, SiteSettings } from '../types/election';

const ADMIN_HASH = 'e13e2b69410e661c4ae0f424fcf568d8fc5f26b73e89f6ee9901bb7aa7db573e';
const LOGO_PATH = '/assets/aistudio/logo_85913436.png';
const KANTOR_PHOTO_PATH = '/assets/aistudio/kantor_desa_karanggan_13a4de1a.jpg';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

async function fetchAsDataUrl(path: string): Promise<string> {
  try {
    const res = await fetch(path);
    if (!res.ok) return path;
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : path);
      reader.onerror = () => resolve(path);
      reader.readAsDataURL(blob);
    });
  } catch {
    return path;
  }
}

export function downloadTemplateFormulir(title: string, content: string, filename: string): void {
  const docHtml = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: "Times New Roman", serif; max-width: 760px; margin: 32px auto; padding: 24px; color: #111; line-height: 1.65; }
    .kop { text-align: center; border-bottom: 3px double #111; padding-bottom: 12px; margin-bottom: 24px; }
    .kop h2, .kop h3, .kop p { margin: 2px 0; }
    pre { white-space: pre-wrap; font-family: "Times New Roman", serif; font-size: 14px; }
    @media print { button { display:none; } }
  </style>
</head>
<body>
  <div class="kop">
    <h3>PEMERINTAH KABUPATEN BOGOR</h3>
    <h3>KECAMATAN GUNUNG PUTRI</h3>
    <h2>PEMERINTAH DESA KARANGGAN</h2>
    <p>Sekretariat Panitia Pemilihan Ketua RW Periode 2027–2030 · Kasi Pemerintahan : hadilatif</p>
  </div>
  <h3 style="text-align:center;text-decoration:underline;margin-bottom:20px;">${escapeHtml(title)}</h3>
  <pre>${escapeHtml(content)}</pre>
  <button onclick="window.print()" style="margin-top:24px;padding:8px 16px;">Cetak / Simpan sebagai PDF</button>
</body>
</html>`;

  const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildStandaloneIndexHtml(
  settings: SiteSettings = DEFAULT_SITE_SETTINGS,
  rwRecords: RwCombinedRecord[],
  includePrivatePii: boolean,
  logoSrc: string = LOGO_PATH,
  kantorSrc: string = KANTOR_PHOTO_PATH,
): string {
  const initialSite = {
    heroTitle: settings.heroTitle,
    heroSubtitle: settings.heroSubtitle,
    tickerText: settings.tickerText,
    kadesName: settings.kadesName,
    kadesTitle: settings.kadesTitle || 'Kepala Desa Karanggan',
    kadesMessage: settings.kadesMessage,
  };

  const initialRws = rwRecords.map((rw) => {
    const idx = parseInt(rw.rwNumber, 10) || 1;
    const kadus = idx <= 5 ? 'Kadus 1' : idx <= 8 ? 'Kadus 2' : 'Kadus 3';
    return {
      rwId: rw.rwId,
      rwLabel: rw.rwLabel,
      dusun: rw.dusun,
      kadus,
      electedName: rw.electedName || '',
      nik: includePrivatePii ? rw.privateData?.nik || '' : '',
      wa: includePrivatePii ? rw.privateData?.whatsapp || '' : '',
      address: includePrivatePii ? rw.privateData?.fullAddress || '' : '',
      committeeChair: rw.committeeChair || '',
      committeePhone: includePrivatePii ? rw.privateData?.committeePhone || '' : '',
      method: rw.selectionMethod || 'Demokrasi',
      electionDate: rw.electionDate || '',
      status: rw.berkasStatus || 'Lengkap',
      notes: rw.berkasNotes || 'Seluruh 9 berkas administrasi telah selesai dan lengkap.',
      checklist: normalizeChecklist(rw.checklist),
    };
  });

  const safeTitle = escapeHtml(initialSite.heroTitle);
  const safeLogo = escapeHtml(logoSrc);
  const safeKantor = escapeHtml(kantorSrc);

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} | Kec. Gunung Putri, Kab. Bogor</title>
  <meta name="description" content="Portal resmi Pemilihan Ketua RW Se-Desa Karanggan Periode 2027–2030, Kecamatan Gunung Putri, Kabupaten Bogor. Kasi Pemerintahan : hadilatif." />
  <link rel="icon" type="image/png" href="${safeLogo}" />
  <style>
    :root {
      --bg: #fbf9f5;
      --surface: #ffffff;
      --surface-warm: #f3efe7;
      --ink: #1c1917;
      --muted: #57534e;
      --line: #e7e5e4;
      --accent: #1e3a8a;
      --accent-dark: #172e6e;
      --amber: #92400e;
      --ok-bg: #ecfdf5;
      --ok-ink: #065f46;
      --ok-line: #a7f3d0;
      --warn-bg: #fffbeb;
      --warn-ink: #92400e;
      --warn-line: #fde68a;
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      line-height: 1.55;
    }
    h1, h2, h3, h4, .serif { font-family: Georgia, Cambria, "Times New Roman", serif; margin: 0; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; }
    .container { max-width: 1160px; margin: 0 auto; padding: 0 20px; }
    a { color: inherit; }

    /* Header */
    header { position: sticky; top: 0; z-index: 30; background: #fff; border-bottom: 1px solid var(--line); }
    .header-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 10px 0; }
    .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; min-width: 0; }
    .brand img { width: 40px; height: 44px; object-fit: contain; flex-shrink: 0; }
    .brand-title { font-family: Georgia, serif; font-size: 11px; font-weight: 700; line-height: 1.25; }
    .brand-sub { font-size: 11px; color: var(--muted); line-height: 1.25; }
    .utilities { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .clock { font-size: 12px; color: var(--muted); padding-right: 10px; border-right: 1px solid var(--line); white-space: nowrap; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      padding: 7px 13px; font-size: 12px; font-weight: 600; border-radius: 6px;
      border: 1px solid var(--line); background: #fff; color: var(--ink);
      cursor: pointer; white-space: nowrap; text-decoration: none;
    }
    .btn:hover { background: #f5f5f4; }
    .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; }
    .btn-primary:hover { background: var(--accent-dark); }
    .btn-dark { background: var(--ink); border-color: var(--ink); color: #fff; }
    .btn-ok { background: #065f46; border-color: #065f46; color: #fff; }
    .btn-sm { padding: 5px 10px; font-size: 11px; }

    .nav-bar { background: var(--bg); border-top: 1px solid #f5f5f4; }
    .nav-inner { display: flex; gap: 20px; overflow-x: auto; padding: 8px 0; }
    .nav-inner a { font-size: 12px; font-weight: 600; color: #44403c; text-decoration: none; white-space: nowrap; }
    .nav-inner a:hover { color: var(--accent); text-decoration: underline; }

    /* Running Ticker */
    .ticker { display: flex; align-items: center; background: var(--accent); color: var(--bg); overflow: hidden; font-size: 12px; }
    .ticker-label { background: var(--amber); color: #fff; font-weight: 700; font-size: 11px; padding: 5px 12px; flex-shrink: 0; z-index: 2; }
    .ticker-window { flex: 1; overflow: hidden; padding: 5px 0; }
    .ticker-track { display: inline-flex; white-space: nowrap; animation: marquee 34s linear infinite; }
    .ticker:hover .ticker-track { animation-play-state: paused; }
    .ticker-track span { padding-right: 64px; }
    @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }

    /* Active Admin Bar */
    .admin-bar { background: #065f46; color: #ecfdf5; font-size: 12px; padding: 8px 0; }
    .admin-bar-inner { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }

    /* Sections */
    section { padding: 40px 0; border-bottom: 1px solid var(--line); }
    .section-kicker { font-size: 12px; color: var(--muted); margin-bottom: 4px; }
    .section-title { font-size: 26px; font-weight: 600; margin-bottom: 8px; }
    .section-desc { font-size: 14px; color: var(--muted); max-width: 720px; margin: 0 0 20px; }

    /* Hero */
    .hero-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 28px; align-items: center; }
    .card { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 18px; }
    .photo-card { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; margin: 0; }
    .photo-card img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; object-position: center; display: block; }
    .photo-cap { padding: 12px 16px; background: var(--bg); border-top: 1px solid var(--line); display: flex; justify-content: space-between; align-items: center; gap: 8px; }

    /* KPI Grid */
    .kpi-grid { margin-top: 24px; display: grid; grid-template-columns: repeat(4, 1fr); background: #fff; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
    .kpi-item { padding: 16px; border-right: 1px solid var(--line); }
    .kpi-item:last-child { border-right: 0; }
    .kpi-val { font-family: Georgia, serif; font-size: 22px; font-weight: 700; margin: 4px 0; }
    .progress { height: 8px; background: #e7e5e4; border-radius: 99px; overflow: hidden; margin-top: 8px; }
    .progress-bar { height: 100%; background: var(--accent); transition: width 0.3s; }

    /* Grids */
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }

    /* Filters & Table */
    .filters { background: #fff; border: 1px solid var(--line); border-radius: 8px; padding: 12px; display: grid; grid-template-columns: 2fr 1fr 1fr auto; gap: 10px; align-items: center; margin-bottom: 16px; }
    input, select, textarea { width: 100%; padding: 8px 10px; border: 1px solid #d6d3d1; border-radius: 6px; font-size: 13px; font-family: inherit; background: #fff; color: var(--ink); }
    .table-wrap { background: #fff; border: 1px solid var(--line); border-radius: 8px; overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; min-width: 720px; }
    th, td { padding: 11px 14px; text-align: left; border-bottom: 1px solid var(--line); font-size: 13px; vertical-align: middle; }
    th { background: var(--bg); color: var(--muted); font-size: 12px; }
    .expand-row td { background: var(--bg); padding: 14px 16px; }
    .berkas-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 10px; }
    .berkas-item { background: #fff; border: 1px solid var(--line); border-radius: 5px; padding: 7px 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; }
    .score-wrap { display: flex; align-items: center; gap: 8px; }
    .score-bar { width: 64px; height: 6px; background: #e7e5e4; border-radius: 99px; overflow: hidden; }
    .score-fill { height: 100%; background: var(--accent); }
    .badge { display: inline-block; padding: 3px 9px; border-radius: 4px; font-size: 11px; font-weight: 700; border: 1px solid; white-space: nowrap; }
    .badge-ok { background: var(--ok-bg); color: var(--ok-ink); border-color: var(--ok-line); }
    .badge-warn { background: var(--warn-bg); color: var(--warn-ink); border-color: var(--warn-line); }
    .badge-info { background: #eff6ff; color: var(--accent); border-color: #bfdbfe; }
    .badge-muted { background: #f5f5f4; color: #57534e; border-color: #e7e5e4; }
    .mobile-cards { display: none; gap: 12px; flex-direction: column; }

    /* Footer */
    footer { background: #1c1917; color: #e7e5e4; padding: 36px 0 22px; }
    .footer-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
    .footer-bottom { margin-top: 24px; padding-top: 14px; border-top: 1px solid #44403c; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; font-size: 12px; color: #a8a29e; }

    /* Modals */
    .modal-backdrop { position: fixed; inset: 0; z-index: 60; background: rgba(12, 10, 9, 0.55); display: none; align-items: center; justify-content: center; padding: 16px; }
    .modal-backdrop.open { display: flex; }
    .modal { background: #fff; border: 1px solid var(--line); border-radius: 8px; width: 100%; max-width: 720px; max-height: 90vh; overflow-y: auto; }
    .modal-sm { max-width: 400px; }
    .modal-head { padding: 14px 18px; border-bottom: 1px solid var(--line); background: var(--bg); display: flex; justify-content: space-between; align-items: center; }
    .modal-body { padding: 18px; display: grid; gap: 12px; }
    .form-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
    .check-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .check-item { display: flex; align-items: flex-start; gap: 6px; border: 1px solid var(--line); padding: 8px; border-radius: 6px; font-size: 12px; cursor: pointer; }
    .check-item input { width: auto; margin-top: 2px; }
    label.field-label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 4px; color: #44403c; }
    .hidden { display: none !important; }
    .tpl-box { background: var(--bg); border: 1px solid var(--line); border-radius: 8px; padding: 18px; margin-top: 20px; }
    .tpl-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 12px; }

    @media (max-width: 900px) {
      .hero-grid, .kpi-grid, .grid-3, .footer-grid, .filters, .form-grid, .check-grid, .berkas-grid, .tpl-grid {
        grid-template-columns: 1fr;
      }
      .kpi-item { border-right: 0; border-bottom: 1px solid var(--line); }
      .kpi-item:last-child { border-bottom: 0; }
      .clock { display: none; }
      .table-wrap { display: none; }
      .mobile-cards { display: flex; }
    }
    @media print {
      header, .admin-bar, .no-print { display: none !important; }
      body { background: #fff; }
      section { padding: 18px 0; }
    }
  </style>
</head>
<body>
  <header>
    <div class="container header-top">
      <a href="#beranda" class="brand">
        <img id="headerLogoImg" src="${safeLogo}" alt="Logo Pemerintah Desa Karanggan" />
        <div>
          <div class="brand-title">Pemerintah Desa Karanggan</div>
          <div class="brand-sub">Kecamatan Gunung Putri, Kabupaten Bogor</div>
        </div>
      </a>
      <div class="utilities no-print">
        <div id="wibClock" class="clock mono">--:--:-- WIB</div>
        <button type="button" class="btn" onclick="window.print()">Cetak Laporan</button>
        <button type="button" id="adminBtn" class="btn btn-dark" onclick="openLoginOrPanel()">Login Admin</button>
      </div>
    </div>
    <nav class="nav-bar no-print" aria-label="Navigasi Utama">
      <div class="container nav-inner">
        <a href="#beranda">Beranda</a>
        <a href="#data-rw">Data RW</a>
        <a href="#panduan">Panduan</a>
        <a href="#kontak">Kontak</a>
      </div>
    </nav>
    <div class="ticker">
      <div class="ticker-label">Info Resmi</div>
      <div class="ticker-window">
        <div class="ticker-track" id="tickerTrack"></div>
      </div>
    </div>
  </header>

  <div id="activeAdminBar" class="admin-bar hidden no-print">
    <div class="container admin-bar-inner">
      <span><strong>Kontrol Admin Aktif</strong> — Edit data 13 RW, checklist 9 berkas, &amp; teks situs.</span>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-sm" onclick="openSiteModal()">Ubah Teks</button>
        <button type="button" class="btn btn-sm" onclick="markAllComplete()">Tandai 13 RW Lengkap</button>
        <button type="button" class="btn btn-sm" onclick="exportCurrentHtml()">Simpan Salinan index.html</button>
        <button type="button" class="btn btn-sm" onclick="logoutAdmin()">Keluar</button>
      </div>
    </div>
  </div>

  <main>
    <!-- BERANDA -->
    <section id="beranda">
      <div class="container">
        <div class="hero-grid">
          <div style="display:flex;flex-direction:column;gap:16px;">
            <div>
              <div class="section-kicker mono">Pemerintah Desa Karanggan · Periode 2027–2030</div>
              <h1 id="heroTitle" style="font-size:34px;line-height:1.18;margin-bottom:10px;"></h1>
              <p id="heroSubtitle" style="font-size:15px;color:#57534e;margin:0;"></p>
            </div>
            <div class="card">
              <div style="font-size:12px;color:#92400e;" class="mono" id="kadesTitleText">Sambutan Resmi Kepala Desa Karanggan</div>
              <h3 id="kadesNameText" style="font-size:18px;margin:4px 0 6px;"></h3>
              <p id="kadesMessageText" style="font-size:14px;color:#44403c;margin:0;"></p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;" class="no-print">
              <a href="#data-rw" class="btn btn-primary">Lihat Data RW</a>
              <a href="#panduan" class="btn">Panduan Persyaratan Berkas</a>
              <button type="button" id="editSiteBtn" class="btn hidden" onclick="openSiteModal()">Ubah Teks</button>
            </div>
          </div>
          <figure class="photo-card">
            <img id="kantorPhotoImg" src="${safeKantor}" alt="Kantor Pemerintah Desa Karanggan, Kec. Gunung Putri, Kab. Bogor" />
            <figcaption class="photo-cap">
              <div>
                <div class="serif" style="font-weight:700;font-size:14px;">Kantor Desa Karanggan</div>
                <div style="font-size:12px;color:#57534e;">Kec. Gunung Putri, Kab. Bogor</div>
              </div>
              <span class="mono" style="font-size:11px;color:#57534e;">2027–2030</span>
            </figcaption>
          </figure>
        </div>

        <div class="kpi-grid">
          <div class="kpi-item">
            <div style="font-size:12px;color:#57534e;">Total RW Terdata</div>
            <div class="kpi-val mono" id="kpiTotal">13 RW</div>
            <div style="font-size:12px;color:#57534e;">Kadus 1, Kadus 2, &amp; Kadus 3</div>
          </div>
          <div class="kpi-item">
            <div style="font-size:12px;color:#57534e;">Berkas Lengkap</div>
            <div class="kpi-val mono" style="color:#065f46;" id="kpiLengkap">13 RW</div>
            <div style="font-size:12px;color:#57534e;">Seluruh 9 dokumen terverifikasi</div>
          </div>
          <div class="kpi-item">
            <div style="font-size:12px;color:#57534e;">Belum Lengkap / Proses</div>
            <div class="kpi-val mono" style="color:#92400e;" id="kpiProses">0 RW</div>
            <div style="font-size:12px;color:#57534e;">Menunggu verifikasi / pelengkapan</div>
          </div>
          <div class="kpi-item">
            <div style="display:flex;justify-content:space-between;font-size:12px;color:#57534e;">
              <span>Progres Keseluruhan</span>
              <strong class="mono" id="kpiPercent" style="color:#1e3a8a;">100%</strong>
            </div>
            <div class="progress"><div class="progress-bar" id="kpiBar" style="width:100%;"></div></div>
            <div class="mono" style="font-size:12px;color:#57534e;margin-top:6px;" id="kpiSub">13 dari 13 RW selesai</div>
          </div>
        </div>
      </div>
    </section>

    <!-- DATA RW -->
    <section id="data-rw" style="background:#fff;">
      <div class="container">
        <div class="section-kicker mono">Rekapitulasi 9 Berkas Wajib</div>
        <h2 class="section-title">Data RW &amp; Rekapitulasi Kelengkapan Berkas</h2>
        <p class="section-desc">Pantau status verifikasi 9 berkas wajib di 13 RW Desa Karanggan (Kadus 1: RW 001–005, Kadus 2: RW 006–008, Kadus 3: RW 009–013). Verifikasi oleh Kasi Pemerintahan : hadilatif.</p>

        <div class="filters no-print">
          <input type="text" id="searchInput" placeholder="Cari nomor RW atau nama Ketua RW..." oninput="renderRw()" />
          <select id="dusunFilter" onchange="renderRw()">
            <option value="Semua">Semua Kedusunan</option>
            <option value="Dusun 1">Kadus 1 (Dusun 1)</option>
            <option value="Dusun 2">Kadus 2 (Dusun 2)</option>
            <option value="Dusun 3">Kadus 3 (Dusun 3)</option>
          </select>
          <select id="statusFilter" onchange="renderRw()">
            <option value="Semua">Semua Status Berkas</option>
            <option value="Lengkap">Lengkap</option>
            <option value="Belum Lengkap">Belum Lengkap</option>
            <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
            <option value="Belum Proses">Belum Proses</option>
          </select>
          <span class="mono" style="font-size:12px;color:#57534e;white-space:nowrap;" id="countLabel">13/13 RW</span>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nomor RW &amp; Kedusunan</th>
                <th>Ketua RW Terpilih</th>
                <th>Metode / Tgl. Pemilihan</th>
                <th>Skor Berkas</th>
                <th>Status Verifikasi</th>
                <th class="no-print" style="text-align:right;">Aksi</th>
              </tr>
            </thead>
            <tbody id="rwTableBody"></tbody>
          </table>
        </div>

        <div class="mobile-cards" id="rwMobileCards"></div>
      </div>
    </section>

    <!-- PANDUAN -->
    <section id="panduan">
      <div class="container">
        <div class="section-kicker mono">Acuan Resmi Panitia RW</div>
        <h2 class="section-title">Panduan &amp; Daftar Persyaratan Berkas</h2>
        <p class="section-desc">Daftar persyaratan utama dan kelengkapan berkas serah terima dari panitia pemilihan tingkat RW ke Sekretariat Desa Karanggan.</p>
        <div class="grid-3">
          <div class="card"><div class="mono" style="font-size:12px;color:#1e3a8a;">01.</div><h3 style="font-size:16px;margin:4px 0;">Fotokopi KTP &amp; KK</h3><p style="font-size:13px;color:#57534e;margin:0;">Melampirkan fotokopi KTP elektronik dan Kartu Keluarga domisili wilayah RW setempat yang masih berlaku.</p></div>
          <div class="card"><div class="mono" style="font-size:12px;color:#1e3a8a;">02.</div><h3 style="font-size:16px;margin:4px 0;">Fotokopi Ijazah Terakhir</h3><p style="font-size:13px;color:#57534e;margin:0;">Salinan ijazah pendidikan terakhir yang jelas dan terbaca sebagai syarat administrasi.</p></div>
          <div class="card"><div class="mono" style="font-size:12px;color:#1e3a8a;">03.</div><h3 style="font-size:16px;margin:4px 0;">Pas Foto 4x6</h3><p style="font-size:13px;color:#57534e;margin:0;">Pas foto berwarna terbaru ukuran 4x6 cm (2 lembar) dengan pakaian rapi dan sopan.</p></div>
          <div class="card"><div class="mono" style="font-size:12px;color:#1e3a8a;">04.</div><h3 style="font-size:16px;margin:4px 0;">Surat Pernyataan Bersedia Menjadi Ketua RW</h3><p style="font-size:13px;color:#57534e;margin:0;">Surat pernyataan bermeterai berisi kesanggupan mengabdi serta menjaga kerukunan warga.</p></div>
          <div class="card"><div class="mono" style="font-size:12px;color:#1e3a8a;">05.</div><h3 style="font-size:16px;margin:4px 0;">Berita Acara Pemilihan</h3><p style="font-size:13px;color:#57534e;margin:0;">Ditandatangani oleh Ketua, Sekretaris Panitia RW, saksi, serta mengetahui Babinsa/Bhabinkamtibmas.</p></div>
          <div class="card"><div class="mono" style="font-size:12px;color:#1e3a8a;">06.</div><h3 style="font-size:16px;margin:4px 0;">Daftar Hadir Pemilih</h3><p style="font-size:13px;color:#57534e;margin:0;">Rekapitulasi tanda tangan warga/kepala keluarga yang hadir pada pemungutan suara atau musyawarah aklamasi.</p></div>
        </div>

        <div class="tpl-box no-print">
          <h3 style="font-size:17px;">Unduh Formulir &amp; Template Administrasi</h3>
          <p style="font-size:12px;color:#57534e;margin:4px 0 0;">Setiap formulir dapat langsung dicetak atau disimpan sebagai PDF melalui browser.</p>
          <div class="tpl-grid">
            <button type="button" class="btn" style="justify-content:space-between;padding:10px 12px;" onclick="downloadTpl(0)"><span>Surat Pernyataan Ketua RW</span><span>Unduh</span></button>
            <button type="button" class="btn" style="justify-content:space-between;padding:10px 12px;" onclick="downloadTpl(1)"><span>Berita Acara Pemilihan RW</span><span>Unduh</span></button>
            <button type="button" class="btn" style="justify-content:space-between;padding:10px 12px;" onclick="downloadTpl(2)"><span>Daftar Hadir Pemilih</span><span>Unduh</span></button>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- FOOTER -->
  <footer id="kontak">
    <div class="container">
      <div class="footer-grid">
        <div>
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
            <img id="footerLogoImg" src="${safeLogo}" alt="Logo Pemerintah Desa Karanggan" style="width:36px;height:40px;object-fit:contain;" />
            <div>
              <div class="serif" style="font-size:11px;font-weight:700;color:#fff;">Pemerintah Desa Karanggan</div>
              <div style="font-size:11px;color:#a8a29e;">Kec. Gunung Putri, Kab. Bogor</div>
            </div>
          </div>
          <p style="font-size:13px;color:#d6d3d1;margin:0;">Kantor Pemerintah Desa Karanggan, Kec. Gunung Putri, Kab. Bogor.</p>
        </div>
        <div>
          <h3 style="font-size:15px;color:#fff;margin-bottom:8px;">Kontak Resmi</h3>
          <p style="font-size:13px;color:#d6d3d1;margin:0 0 6px;">Kasi Pemerintahan : hadilatif</p>
          <p style="font-size:13px;color:#d6d3d1;margin:0;">Email: <a href="mailto:pemdeskaranggan@bogorkab.go.id" style="color:#93c5fd;">pemdeskaranggan@bogorkab.go.id</a></p>
        </div>
        <div>
          <h3 style="font-size:15px;color:#fff;margin-bottom:8px;">Jam Pelayanan</h3>
          <p style="font-size:13px;color:#d6d3d1;margin:0;">Senin–Jumat, 08.00–16.00 WIB<br />Sekretariat Panitia Pemilihan Ketua RW</p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 Pemerintah Desa Karanggan — Pemilihan Ketua RW Periode 2027–2030</span>
        <span class="no-print"><button type="button" class="btn btn-sm" onclick="openLoginOrPanel()">Admin-Control</button></span>
      </div>
    </div>
  </footer>

  <!-- MODAL LOGIN ADMIN -->
  <div id="loginModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="loginTitle">
    <div class="modal modal-sm">
      <div class="modal-head">
        <h3 id="loginTitle" style="font-size:17px;">Login Admin-Control</h3>
        <button type="button" class="btn btn-sm" onclick="closeModal('loginModal')">Tutup</button>
      </div>
      <form class="modal-body" onsubmit="handleLogin(event)" autocomplete="off">
        <p style="font-size:12px;color:#57534e;margin:0;">Masuk untuk mengubah data Ketua RW, checklist 9 berkas, dan tulisan penting portal.</p>
        <div id="loginErr" style="color:#b91c1c;background:#fef2f2;border:1px solid #fecaca;padding:8px 10px;border-radius:6px;font-size:12px;" class="hidden"></div>
        <div>
          <label class="field-label" for="loginUser">Username</label>
          <input id="loginUser" type="text" required placeholder="Masukkan username" autocomplete="username" />
        </div>
        <div>
          <label class="field-label" for="loginPass">Kata Sandi</label>
          <input id="loginPass" type="password" required placeholder="Masukkan kata sandi" autocomplete="current-password" />
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;">Masuk Kontrol Admin</button>
      </form>
    </div>
  </div>

  <!-- MODAL EDIT RW -->
  <div id="rwModal" class="modal-backdrop" role="dialog" aria-modal="true">
    <div class="modal">
      <div class="modal-head">
        <h3 id="rwModalTitle" style="font-size:17px;">Edit Data RW</h3>
        <button type="button" class="btn btn-sm" onclick="closeModal('rwModal')">Tutup</button>
      </div>
      <form class="modal-body" onsubmit="handleSaveRw(event)">
        <input type="hidden" id="editRwId" />
        <div class="form-grid">
          <div><label class="field-label">Nama Ketua RW Terpilih</label><input id="fElectedName" type="text" /></div>
          <div><label class="field-label">NIK (16 Digit — Privat Admin)</label><input id="fNik" type="text" maxlength="16" inputmode="numeric" /></div>
          <div><label class="field-label">No. WhatsApp Ketua RW</label><input id="fWa" type="text" /></div>
          <div><label class="field-label">Nama Ketua Panitia RW</label><input id="fPanitia" type="text" /></div>
          <div><label class="field-label">No. HP Panitia RW</label><input id="fPanitiaPhone" type="text" /></div>
          <div>
            <label class="field-label">Metode Pemilihan</label>
            <select id="fMethod">
              <option value="Demokrasi">Demokrasi</option>
              <option value="Aklamasi">Aklamasi</option>
              <option value="Belum Ditentukan">Belum Ditentukan</option>
            </select>
          </div>
          <div><label class="field-label">Tanggal Pemilihan</label><input id="fDate" type="date" /></div>
          <div>
            <label class="field-label">Status Verifikasi</label>
            <select id="fStatus">
              <option value="Lengkap">Lengkap</option>
              <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
              <option value="Belum Lengkap">Belum Lengkap</option>
              <option value="Belum Proses">Belum Proses</option>
            </select>
          </div>
        </div>
        <div><label class="field-label">Alamat Lengkap</label><input id="fAddress" type="text" /></div>
        <div>
          <label class="field-label">Checklist 9 Berkas Wajib</label>
          <div class="check-grid" id="checklistContainer"></div>
        </div>
        <div><label class="field-label">Catatan Verifikasi (Kasi Pemerintahan : hadilatif)</label><textarea id="fNotes" rows="2"></textarea></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn" onclick="closeModal('rwModal')">Batal</button>
          <button type="submit" class="btn btn-primary">Simpan Data RW</button>
        </div>
      </form>
    </div>
  </div>

  <!-- MODAL EDIT SITUS -->
  <div id="siteModal" class="modal-backdrop" role="dialog" aria-modal="true">
    <div class="modal">
      <div class="modal-head">
        <h3 style="font-size:17px;">Pengaturan Tulisan Penting</h3>
        <button type="button" class="btn btn-sm" onclick="closeModal('siteModal')">Tutup</button>
      </div>
      <form class="modal-body" onsubmit="handleSaveSite(event)">
        <div><label class="field-label">Teks Berjalan (Running Ticker)</label><textarea id="sTicker" rows="2"></textarea></div>
        <div><label class="field-label">Judul Utama</label><input id="sTitle" type="text" /></div>
        <div><label class="field-label">Subjudul</label><textarea id="sSubtitle" rows="2"></textarea></div>
        <div><label class="field-label">Nama Kepala Desa</label><input id="sKadesName" type="text" /></div>
        <div><label class="field-label">Sambutan Kepala Desa</label><textarea id="sKadesMsg" rows="3"></textarea></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-ok" onclick="markAllComplete()">Tandai 13 RW Lengkap</button>
            <button type="button" class="btn" onclick="exportCurrentHtml()">Unduh Salinan index.html</button>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn" onclick="logoutAdmin()">Keluar Admin</button>
            <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <script>
    const CHECKLIST_DEF = [
      ["ktpKk", "01. Fotokopi KTP & KK"],
      ["ijazahTerakhir", "02. Fotokopi Ijazah Terakhir"],
      ["pasFoto", "03. Pas Foto 4x6"],
      ["suratPernyataan", "04. Surat Pernyataan Bersedia"],
      ["skPanitia", "05. SK Panitia Pemilihan RW"],
      ["daftarPemilihTetap", "06. Rekap DPT / KK"],
      ["beritaAcara", "07. Berita Acara Pemilihan"],
      ["daftarHadir", "08. Daftar Hadir Pemilih"],
      ["hasilPerhitungan", "09. Rekapitulasi Hasil"]
    ];

    const TEMPLATES = [
      {
        title: "Surat Pernyataan Bersedia Menjadi Ketua RW",
        filename: "formulir-surat-pernyataan-ketua-rw.html",
        content: "Yang bertanda tangan di bawah ini:\\n\\nNama Lengkap       : ....................................................\\nNIK                : ....................................................\\nTempat / Tgl Lahir : ....................................................\\nAlamat Lengkap     : ....................................................\\nRW / Dusun         : RW ... / Dusun ... Desa Karanggan\\nNo. HP / WhatsApp  : ....................................................\\n\\nDengan ini menyatakan dengan sesungguhnya bahwa saya BERSEDIA dipilih menjadi Ketua RW ...... Periode 2027–2030 di wilayah Desa Karanggan, Kecamatan Gunung Putri, Kabupaten Bogor, serta sanggup mematuhi tata tertib pemilihan yang berlaku.\\n\\nKaranggan, ........................ 2026\\nYang membuat pernyataan,\\n\\n(Meterai Rp10.000)\\n\\n(........................................)"
      },
      {
        title: "Template Berita Acara Pemilihan Ketua RW",
        filename: "template-berita-acara-pemilihan-rw.html",
        content: "Pada hari ini ................ tanggal ...... bulan ................ tahun 2026, telah dilaksanakan Pemilihan Ketua RW ...... (Dusun ......) Desa Karanggan, Kecamatan Gunung Putri, Kabupaten Bogor.\\n\\nMetode Pemilihan : [  ] Demokrasi (Pemungutan Suara)   [  ] Aklamasi (Musyawarah Mufakat)\\nJumlah DPT / KK  : ............ pemilih\\nJumlah Hadir     : ............ pemilih\\n\\nBerdasarkan hasil musyawarah / penghitungan suara yang sah, menetapkan:\\nNama Ketua RW Terpilih : ....................................................\\nTotal Perolehan Suara  : ............ suara\\n\\nMengetahui,                                      Karanggan, .................... 2026\\nBabinsa / Bhabinkamtibmas,                       Ketua Panitia Pemilihan RW ......,\\n\\n(........................................)       (........................................)"
      },
      {
        title: "Template Daftar Hadir Pemilih",
        filename: "template-daftar-hadir-pemilih-rw.html",
        content: "Kegiatan : Pemilihan Ketua RW ...... (Dusun ......) Periode 2027–2030\\nHari/Tgl : ................................. 2026\\nTempat   : .................................\\n\\nNo | Nama Lengkap Pemilih        | Alamat / Blok      | Tanda Tangan\\n---+-----------------------------+--------------------+---------------\\n 1 |                             |                    |\\n 2 |                             |                    |\\n 3 |                             |                    |\\n 4 |                             |                    |\\n 5 |                             |                    |\\n 6 |                             |                    |\\n 7 |                             |                    |\\n 8 |                             |                    |\\n 9 |                             |                    |\\n10 |                             |                    |\\n\\nKetua Panitia Pemilihan RW ......,\\n\\n(........................................)"
      }
    ];

    const ADMIN_HASH = "${ADMIN_HASH}";
    const KEY_SITE = "karanggan_html_site_v3";
    const KEY_RW = "karanggan_html_rw_v3";

    const DEFAULT_SITE = ${safeJsonForScript(initialSite)};
    const DEFAULT_RWS = ${safeJsonForScript(initialRws)};

    let siteData = (() => {
      try { return JSON.parse(localStorage.getItem(KEY_SITE) || "null") || DEFAULT_SITE; }
      catch { return DEFAULT_SITE; }
    })();
    let rwData = (() => {
      try { return JSON.parse(localStorage.getItem(KEY_RW) || "null") || DEFAULT_RWS; }
      catch { return DEFAULT_RWS; }
    })();
    let isAdmin = (() => {
      try { return sessionStorage.getItem("karanggan_html_admin") === "true"; }
      catch { return false; }
    })();
    let expandedId = null;

    function allTrueChecklist() {
      const obj = {};
      CHECKLIST_DEF.forEach(([k]) => { obj[k] = true; });
      return obj;
    }

    function esc(str) {
      return String(str || "")
        .replace(/&/g, "&amp;").replace(/</g, "&lt;")
        .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    // Pure-JS SHA-256 fallback so Admin Login also works offline over file://
    function sha256Fallback(ascii) {
      function rrot(v, n) { return (v >>> n) | (v << (32 - n)); }
      const bytes = unescape(encodeURIComponent(ascii));
      const len = bytes.length;
      const words = [];
      for (let i = 0; i < len; i++) words[i >> 2] |= (bytes.charCodeAt(i) & 0xff) << (24 - (i % 4) * 8);
      words[len >> 2] |= 0x80 << (24 - (len % 4) * 8);
      words[(((len + 8) >> 6) + 1) * 16 - 1] = len * 8;
      const K = [
        0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
        0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
        0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
        0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
        0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
        0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
        0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
        0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
      ];
      let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
      const w = new Array(64);
      for (let i = 0; i < words.length; i += 16) {
        for (let t = 0; t < 16; t++) w[t] = words[i + t] | 0;
        for (let t = 16; t < 64; t++) {
          const s0 = rrot(w[t-15],7) ^ rrot(w[t-15],18) ^ (w[t-15] >>> 3);
          const s1 = rrot(w[t-2],17) ^ rrot(w[t-2],19) ^ (w[t-2] >>> 10);
          w[t] = (w[t-16] + s0 + w[t-7] + s1) | 0;
        }
        let [a,b,c,d,e,f,g,h] = H;
        for (let t = 0; t < 64; t++) {
          const S1 = rrot(e,6) ^ rrot(e,11) ^ rrot(e,25);
          const ch = (e & f) ^ (~e & g);
          const t1 = (h + S1 + ch + K[t] + w[t]) | 0;
          const S0 = rrot(a,2) ^ rrot(a,13) ^ rrot(a,22);
          const maj = (a & b) ^ (a & c) ^ (b & c);
          const t2 = (S0 + maj) | 0;
          h=g; g=f; f=e; e=(d+t1)|0; d=c; c=b; b=a; a=(t1+t2)|0;
        }
        H = [(H[0]+a)|0,(H[1]+b)|0,(H[2]+c)|0,(H[3]+d)|0,(H[4]+e)|0,(H[5]+f)|0,(H[6]+g)|0,(H[7]+h)|0];
      }
      return H.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
    }

    async function sha256Hex(text) {
      if (window.crypto && window.crypto.subtle) {
        try {
          const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
          return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
        } catch {
          return sha256Fallback(text);
        }
      }
      return sha256Fallback(text);
    }

    function scoreChecklist(ch) {
      return CHECKLIST_DEF.reduce((acc, [k]) => acc + (ch && ch[k] ? 1 : 0), 0);
    }

    function badgeClass(status) {
      if (status === "Lengkap") return "badge badge-ok";
      if (status === "Belum Lengkap") return "badge badge-warn";
      if (status === "Menunggu Verifikasi") return "badge badge-info";
      return "badge badge-muted";
    }

    function updateClock() {
      const now = new Date();
      try {
        const t = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now).replace(/\\./g, ":");
        const d = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", weekday: "short", day: "2-digit", month: "short", year: "numeric" }).format(now);
        document.getElementById("wibClock").textContent = d + " · " + t + " WIB";
      } catch {
        document.getElementById("wibClock").textContent = now.toLocaleTimeString("id-ID") + " WIB";
      }
    }

    function toggleExpand(rwId) {
      expandedId = expandedId === rwId ? null : rwId;
      renderRw();
    }

    function renderSite() {
      document.getElementById("heroTitle").textContent = siteData.heroTitle;
      document.getElementById("heroSubtitle").textContent = siteData.heroSubtitle;
      document.getElementById("kadesTitleText").textContent = "Sambutan Resmi " + (siteData.kadesTitle || "Kepala Desa Karanggan");
      document.getElementById("kadesNameText").textContent = siteData.kadesName;
      document.getElementById("kadesMessageText").textContent = siteData.kadesMessage;

      const tk = esc(siteData.tickerText);
      document.getElementById("tickerTrack").innerHTML = "<span>" + tk + "</span><span>" + tk + "</span>";

      const adminBtn = document.getElementById("adminBtn");
      adminBtn.textContent = isAdmin ? "Panel Admin" : "Login Admin";
      adminBtn.className = isAdmin ? "btn btn-primary" : "btn btn-dark";
      document.getElementById("editSiteBtn").classList.toggle("hidden", !isAdmin);
      document.getElementById("activeAdminBar").classList.toggle("hidden", !isAdmin);
    }

    function renderRw() {
      const q = document.getElementById("searchInput").value.trim().toLowerCase();
      const d = document.getElementById("dusunFilter").value;
      const s = document.getElementById("statusFilter").value;

      const total = rwData.length;
      const lengkap = rwData.filter(r => r.status === "Lengkap").length;
      const proses = rwData.filter(r => r.status === "Belum Lengkap" || r.status === "Menunggu Verifikasi").length;
      const pct = total ? Math.round((lengkap / total) * 100) : 0;

      document.getElementById("kpiTotal").textContent = total + " RW";
      document.getElementById("kpiLengkap").textContent = lengkap + " RW";
      document.getElementById("kpiProses").textContent = proses + " RW";
      document.getElementById("kpiPercent").textContent = pct + "%";
      document.getElementById("kpiBar").style.width = pct + "%";
      document.getElementById("kpiSub").textContent = lengkap + " dari " + total + " RW selesai";

      const filtered = rwData.filter(r => {
        const md = d === "Semua" || r.dusun === d;
        const ms = s === "Semua" || r.status === s;
        const mq = !q ||
          r.rwLabel.toLowerCase().includes(q) ||
          r.dusun.toLowerCase().includes(q) ||
          (r.electedName || "").toLowerCase().includes(q) ||
          (r.committeeChair || "").toLowerCase().includes(q);
        return md && ms && mq;
      });

      document.getElementById("countLabel").textContent = filtered.length + "/" + total + " RW";

      document.getElementById("rwTableBody").innerHTML = filtered.length === 0
        ? '<tr><td colspan="6" style="text-align:center;color:#78716c;padding:28px;">Tidak ada data RW yang sesuai dengan filter pencarian.</td></tr>'
        : filtered.map(r => {
            const sc = scoreChecklist(r.checklist);
            const isExp = expandedId === r.rwId;
            const detailHtml = isExp ? \`<tr class="expand-row"><td colspan="6">
              <div style="font-size:12px;color:#57534e;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                <span>Ketua Panitia RW: <strong style="color:#1c1917;">\${esc(r.committeeChair || "Belum diinput")}</strong>\${isAdmin && r.committeePhone ? ' · HP: <span class="mono">' + esc(r.committeePhone) + '</span>' : ""}</span>
                \${r.notes ? '<span>Catatan: ' + esc(r.notes) + '</span>' : ""}
              </div>
              <div class="berkas-grid">
                \${CHECKLIST_DEF.map(([k, lbl]) => {
                  const ok = Boolean(r.checklist && r.checklist[k]);
                  return \`<div class="berkas-item"><span>\${lbl}</span><strong style="color:\${ok ? "#065f46" : "#a8a29e"};">\${ok ? "Ada" : "Belum"}</strong></div>\`;
                }).join("")}
              </div>
            </td></tr>\` : "";

            return \`<tr>
              <td><strong class="mono">\${esc(r.rwLabel)}</strong><br /><small style="color:#57534e;">\${esc(r.kadus)} · \${esc(r.dusun)}</small></td>
              <td><strong>\${esc(r.electedName || "Ketua RW belum ditetapkan")}</strong></td>
              <td>\${esc(r.method)}<br /><small class="mono" style="color:#57534e;">\${esc(r.electionDate || "Jadwal belum diisi")}</small></td>
              <td>
                <div class="score-wrap">
                  <div class="score-bar"><div class="score-fill" style="width:\${(sc / 9) * 100}%;"></div></div>
                  <strong class="mono" style="font-size:12px;">\${sc}/9</strong>
                </div>
              </td>
              <td><span class="\${badgeClass(r.status)}">\${esc(r.status)}</span></td>
              <td class="no-print" style="text-align:right;white-space:nowrap;">
                \${isAdmin ? \`<button type="button" class="btn btn-primary btn-sm" style="margin-right:6px;" onclick="openRwModal('\${r.rwId}')">Edit / Update</button>\` : ""}
                <button type="button" class="btn btn-sm" onclick="toggleExpand('\${r.rwId}')">\${isExp ? "Tutup" : "9 Berkas"}</button>
              </td>
            </tr>\${detailHtml}\`;
          }).join("");

      document.getElementById("rwMobileCards").innerHTML = filtered.length === 0
        ? '<div class="card" style="text-align:center;color:#78716c;">Tidak ada data RW yang sesuai dengan filter pencarian.</div>'
        : filtered.map(r => {
            const sc = scoreChecklist(r.checklist);
            const isExp = expandedId === r.rwId;
            return \`<div class="card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid var(--line);padding-bottom:8px;margin-bottom:8px;">
                <div><strong class="mono">\${esc(r.rwLabel)}</strong><br /><small style="color:#57534e;">\${esc(r.kadus)} · \${esc(r.dusun)} · \${esc(r.method)}</small></div>
                <span class="\${badgeClass(r.status)}">\${esc(r.status)}</span>
              </div>
              <div style="font-size:13px;display:grid;gap:4px;">
                <div><strong>Ketua RW:</strong> \${esc(r.electedName || "Belum ditetapkan")}</div>
                <div class="mono"><strong>Skor Berkas:</strong> \${sc}/9</div>
              </div>
              <div style="display:flex;gap:8px;margin-top:10px;" class="no-print">
                \${isAdmin ? \`<button type="button" class="btn btn-primary btn-sm" style="flex:1;" onclick="openRwModal('\${r.rwId}')">Edit / Update</button>\` : ""}
                <button type="button" class="btn btn-sm" style="flex:1;" onclick="toggleExpand('\${r.rwId}')">\${isExp ? "Tutup Berkas" : "Rincian 9 Berkas"}</button>
              </div>
              \${isExp ? \`<div style="margin-top:10px;display:grid;gap:4px;">
                \${CHECKLIST_DEF.map(([k, lbl]) => {
                  const ok = Boolean(r.checklist && r.checklist[k]);
                  return \`<div style="display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid var(--line);"><span>\${lbl}</span><strong style="color:\${ok ? "#065f46" : "#a8a29e"};">\${ok ? "Ada" : "Belum"}</strong></div>\`;
                }).join("")}
              </div>\` : ""}
            </div>\`;
          }).join("");
    }

    function openModal(id) { document.getElementById(id).classList.add("open"); }
    function closeModal(id) { document.getElementById(id).classList.remove("open"); }
    function openLoginOrPanel() {
      if (isAdmin) { openSiteModal(); } else { openModal("loginModal"); }
    }

    async function handleLogin(e) {
      e.preventDefault();
      const u = document.getElementById("loginUser").value.trim().toLowerCase();
      const p = document.getElementById("loginPass").value;
      const hex = await sha256Hex(p);
      if (u === "admin" && hex === ADMIN_HASH) {
        isAdmin = true;
        try { sessionStorage.setItem("karanggan_html_admin", "true"); } catch {}
        document.getElementById("loginUser").value = "";
        document.getElementById("loginPass").value = "";
        document.getElementById("loginErr").classList.add("hidden");
        closeModal("loginModal");
        renderSite();
        renderRw();
      } else {
        const err = document.getElementById("loginErr");
        err.textContent = "Username atau kata sandi tidak sesuai.";
        err.classList.remove("hidden");
      }
    }

    function logoutAdmin() {
      isAdmin = false;
      try { sessionStorage.removeItem("karanggan_html_admin"); } catch {}
      closeModal("siteModal");
      renderSite();
      renderRw();
    }

    function openRwModal(rwId) {
      const r = rwData.find(x => x.rwId === rwId);
      if (!r) return;
      document.getElementById("editRwId").value = r.rwId;
      document.getElementById("rwModalTitle").textContent = "Edit Data & 9 Berkas — " + r.rwLabel;
      document.getElementById("fElectedName").value = r.electedName || "";
      document.getElementById("fNik").value = r.nik || "";
      document.getElementById("fWa").value = r.wa || "";
      document.getElementById("fPanitia").value = r.committeeChair || "";
      document.getElementById("fPanitiaPhone").value = r.committeePhone || "";
      document.getElementById("fMethod").value = r.method || "Demokrasi";
      document.getElementById("fDate").value = r.electionDate || "";
      document.getElementById("fStatus").value = r.status || "Lengkap";
      document.getElementById("fAddress").value = r.address || "";
      document.getElementById("fNotes").value = r.notes || "";
      document.getElementById("checklistContainer").innerHTML = CHECKLIST_DEF.map(([k, lbl]) =>
        \`<label class="check-item"><input type="checkbox" id="chk_\${k}" \${r.checklist && r.checklist[k] ? "checked" : ""} /><span>\${lbl}</span></label>\`
      ).join("");
      openModal("rwModal");
    }

    function handleSaveRw(e) {
      e.preventDefault();
      const id = document.getElementById("editRwId").value;
      const idx = rwData.findIndex(x => x.rwId === id);
      if (idx === -1) return;
      const ch = {};
      CHECKLIST_DEF.forEach(([k]) => { ch[k] = document.getElementById("chk_" + k).checked; });
      rwData[idx] = {
        ...rwData[idx],
        electedName: document.getElementById("fElectedName").value.trim(),
        nik: document.getElementById("fNik").value.replace(/\\D/g, "").slice(0, 16),
        wa: document.getElementById("fWa").value.trim(),
        committeeChair: document.getElementById("fPanitia").value.trim(),
        committeePhone: document.getElementById("fPanitiaPhone").value.trim(),
        method: document.getElementById("fMethod").value,
        electionDate: document.getElementById("fDate").value,
        status: document.getElementById("fStatus").value,
        address: document.getElementById("fAddress").value.trim(),
        notes: document.getElementById("fNotes").value.trim(),
        checklist: ch
      };
      try { localStorage.setItem(KEY_RW, JSON.stringify(rwData)); } catch {}
      closeModal("rwModal");
      renderRw();
    }

    function openSiteModal() {
      document.getElementById("sTicker").value = siteData.tickerText;
      document.getElementById("sTitle").value = siteData.heroTitle;
      document.getElementById("sSubtitle").value = siteData.heroSubtitle;
      document.getElementById("sKadesName").value = siteData.kadesName;
      document.getElementById("sKadesMsg").value = siteData.kadesMessage;
      openModal("siteModal");
    }

    function handleSaveSite(e) {
      e.preventDefault();
      siteData.tickerText = document.getElementById("sTicker").value.trim();
      siteData.heroTitle = document.getElementById("sTitle").value.trim();
      siteData.heroSubtitle = document.getElementById("sSubtitle").value.trim();
      siteData.kadesName = document.getElementById("sKadesName").value.trim();
      siteData.kadesMessage = document.getElementById("sKadesMsg").value.trim();
      try { localStorage.setItem(KEY_SITE, JSON.stringify(siteData)); } catch {}
      closeModal("siteModal");
      renderSite();
    }

    function markAllComplete() {
      rwData = rwData.map(r => ({
        ...r,
        checklist: allTrueChecklist(),
        status: "Lengkap",
        notes: r.notes || "Seluruh 9 berkas administrasi telah selesai dan lengkap."
      }));
      try { localStorage.setItem(KEY_RW, JSON.stringify(rwData)); } catch {}
      renderRw();
      closeModal("siteModal");
    }

    function downloadTpl(index) {
      const tpl = TEMPLATES[index];
      if (!tpl) return;
      const docHtml = '<!doctype html><html lang="id"><head><meta charset="UTF-8" /><title>' + esc(tpl.title) + '</title>' +
        '<style>body{font-family:"Times New Roman",serif;max-width:760px;margin:32px auto;padding:24px;color:#111;line-height:1.65;}' +
        '.kop{text-align:center;border-bottom:3px double #111;padding-bottom:12px;margin-bottom:24px;}' +
        '.kop h2,.kop h3,.kop p{margin:2px 0;}pre{white-space:pre-wrap;font-family:"Times New Roman",serif;font-size:14px;}' +
        '@media print{button{display:none;}}</style></head><body>' +
        '<div class="kop"><h3>PEMERINTAH KABUPATEN BOGOR</h3><h3>KECAMATAN GUNUNG PUTRI</h3><h2>PEMERINTAH DESA KARANGGAN</h2>' +
        '<p>Sekretariat Panitia Pemilihan Ketua RW Periode 2027–2030 · Kasi Pemerintahan : hadilatif</p></div>' +
        '<h3 style="text-align:center;text-decoration:underline;margin-bottom:20px;">' + esc(tpl.title) + '</h3>' +
        '<pre>' + esc(tpl.content) + '</pre>' +
        '<button onclick="window.print()" style="margin-top:24px;padding:8px 16px;">Cetak / Simpan sebagai PDF</button></body></html>';
      const blob = new Blob([docHtml], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = tpl.filename;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    function exportCurrentHtml() {
      const clone = document.documentElement.cloneNode(true);
      const bar = clone.querySelector("#activeAdminBar");
      if (bar) bar.classList.add("hidden");
      const raw = "<!doctype html>\\n" + clone.outerHTML;
      const safeSite = JSON.stringify(siteData).replace(/</g, "\\\\u003c").replace(/>/g, "\\\\u003e");
      const safeRws = JSON.stringify(rwData).replace(/</g, "\\\\u003c").replace(/>/g, "\\\\u003e");
      const updated = raw
        .replace(/const DEFAULT_SITE = \\{[\\s\\S]*?\\};/, () => "const DEFAULT_SITE = " + safeSite + ";")
        .replace(/const DEFAULT_RWS = \\[[\\s\\S]*?\\];/, () => "const DEFAULT_RWS = " + safeRws + ";");
      const blob = new Blob([updated], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "index.html";
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    updateClock();
    setInterval(updateClock, 1000);
    renderSite();
    renderRw();
  </script>
</body>
</html>`;
}

export async function downloadStandaloneIndexHtml(
  settings: SiteSettings,
  rwRecords: RwCombinedRecord[],
  includePrivatePii: boolean,
): Promise<void> {
  const [logoSrc, kantorSrc] = await Promise.all([
    fetchAsDataUrl(LOGO_PATH),
    fetchAsDataUrl(KANTOR_PHOTO_PATH),
  ]);
  const html = buildStandaloneIndexHtml(
    settings,
    rwRecords,
    includePrivatePii,
    logoSrc,
    kantorSrc,
  );
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'index.html';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
