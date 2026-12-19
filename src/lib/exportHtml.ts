import {
  COMMITTEE_STRUCTURE,
  DEFAULT_SITE_SETTINGS,
  DUSUN_GROUPS,
  ELECTION_TIMELINE,
  PANDUAN_PERSYARATAN,
} from './defaultData';
import { CHECKLIST_ITEMS, countChecklistCompleted } from './validation';
import type { RwCombinedRecord, SiteSettings } from '../types/election';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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
    <p>Sekretariat Panitia Pemilihan Ketua RW Periode 2026–2031</p>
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
): string {
  const safeTitle = escapeHtml(settings.heroTitle);
  const safeSubtitle = escapeHtml(settings.heroSubtitle);
  const safeKadesName = escapeHtml(settings.kadesName);
  const safeKadesTitle = escapeHtml(settings.kadesTitle);
  const safeKadesMessage = escapeHtml(settings.kadesMessage).replace(/\n/g, '<br />');

  const tableRows = rwRecords
    .map((rw) => {
      const done = countChecklistCompleted(rw.checklist);
      return `<tr>
        <td><strong>${escapeHtml(rw.rwLabel)}</strong><br /><small>${escapeHtml(rw.dusun)}</small></td>
        <td>${escapeHtml(rw.electedName || 'Belum ditetapkan')}</td>
        <td>${escapeHtml(rw.electedRtName || '—')}</td>
        <td>${escapeHtml(rw.selectionMethod)}</td>
        <td>${done}/${CHECKLIST_ITEMS.length}</td>
        <td>${escapeHtml(rw.berkasStatus)}</td>
      </tr>`;
    })
    .join('\n');

  const dusunCards = DUSUN_GROUPS.map((group) => {
    const cards = rwRecords
      .filter((rw) => rw.dusun === group.dusun)
      .map((rw) => {
        const nikText = includePrivatePii
          ? rw.privateData?.nik || rw.maskedNik || 'Belum diinput'
          : rw.maskedNik
            ? `${rw.maskedNik} (Terlindungi)`
            : 'Belum diinput';
        const alamatText = includePrivatePii
          ? rw.privateData?.fullAddress || rw.publicAddressArea || 'Belum diinput'
          : rw.publicAddressArea || `${rw.dusun}, Desa Karanggan`;
        const waText = includePrivatePii
          ? rw.privateData?.whatsapp || 'Belum diinput'
          : 'Khusus Admin';

        return `<article class="card">
          <h4>${escapeHtml(rw.rwLabel)} · ${escapeHtml(group.kadusLabel)}</h4>
          <p><strong>Ketua RW:</strong> ${escapeHtml(rw.electedName || 'Belum ditetapkan')}<br />
          <strong>RT Terpilih:</strong> ${escapeHtml(rw.electedRtName || '—')}<br />
          <strong>NIK:</strong> ${escapeHtml(nikText)}<br />
          <strong>Alamat:</strong> ${escapeHtml(alamatText)}<br />
          <strong>WhatsApp:</strong> ${escapeHtml(waText)}</p>
        </article>`;
      })
      .join('\n');
    return `<h3>${escapeHtml(group.dusun)} (${escapeHtml(group.rangeLabel)})</h3><div class="grid">${cards}</div>`;
  }).join('\n');

  const committeeHtml = COMMITTEE_STRUCTURE.map(
    (g) =>
      `<div><h4>${escapeHtml(g.group)}</h4><ul>${g.members
        .map((m) => `<li><strong>${escapeHtml(m.role)}:</strong> ${escapeHtml(m.name)} — ${escapeHtml(m.detail)}</li>`)
        .join('')}</ul></div>`,
  ).join('\n');

  const timelineHtml = ELECTION_TIMELINE.map(
    (t) => `<li><strong>${escapeHtml(t.step)}. ${escapeHtml(t.title)}</strong> (${escapeHtml(t.period)}): ${escapeHtml(t.description)}</li>`,
  ).join('\n');

  const panduanHtml = PANDUAN_PERSYARATAN.map(
    (p) => `<li><strong>${escapeHtml(p.title)}:</strong> ${escapeHtml(p.detail)}</li>`,
  ).join('\n');

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — Pemerintah Desa Karanggan</title>
  <style>
    body { font-family: system-ui, sans-serif; background:#FBF9F5; color:#1C1917; max-width:1100px; margin:0 auto; padding:24px; line-height:1.6; }
    h1,h2,h3,h4 { font-family: Georgia, serif; }
    table { width:100%; border-collapse:collapse; background:#fff; margin-top:12px; }
    th,td { border:1px solid #d6d3d1; padding:10px; font-size:13px; text-align:left; }
    .grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(260px,1fr)); gap:12px; margin-bottom:20px; }
    .card { background:#fff; border:1px solid #d6d3d1; padding:12px; border-radius:6px; font-size:13px; }
  </style>
</head>
<body>
  <header>
    <p><strong>Pemerintah Desa Karanggan</strong> · Kecamatan Gunung Putri, Kabupaten Bogor</p>
    <h1>${safeTitle}</h1>
    <p>${safeSubtitle}</p>
  </header>
  <section>
    <h2>Sambutan ${safeKadesTitle} — ${safeKadesName}</h2>
    <p>${safeKadesMessage}</p>
  </section>
  <section>
    <h2>Struktur Organisasi &amp; Tim Panitia Pemilihan</h2>
    ${committeeHtml}
  </section>
  <section>
    <h2>Jadwal &amp; Tahapan Pemilihan</h2>
    <ol>${timelineHtml}</ol>
  </section>
  <section>
    <h2>Rekapitulasi Kelengkapan Berkas (9 Berkas Wajib)</h2>
    <table>
      <thead><tr><th>RW &amp; Dusun</th><th>Ketua RW Terpilih</th><th>RT Terpilih</th><th>Metode</th><th>Skor</th><th>Status</th></tr></thead>
      <tbody>${tableRows}</tbody>
    </table>
  </section>
  <section>
    <h2>Detail Wilayah RW</h2>
    ${dusunCards}
  </section>
  <section>
    <h2>Panduan &amp; Daftar Persyaratan Berkas</h2>
    <ol>${panduanHtml}</ol>
  </section>
  <footer style="margin-top:32px;border-top:1px solid #d6d3d1;padding-top:12px;font-size:12px;">
    Kantor Pemerintah Desa Karanggan, Kec. Gunung Putri, Kab. Bogor · Pelayanan Senin–Jumat, 08.00–16.00 WIB<br />
    © 2026 Pemerintah Desa Karanggan — Panitia Pemilihan Ketua RW
  </footer>
</body>
</html>`;
}

export function downloadStandaloneIndexHtml(
  settings: SiteSettings,
  rwRecords: RwCombinedRecord[],
  includePrivatePii: boolean,
): void {
  const html = buildStandaloneIndexHtml(settings, rwRecords, includePrivatePii);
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
