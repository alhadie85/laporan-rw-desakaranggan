import { COMMITTEE_STRUCTURE, ELECTION_TIMELINE } from '../lib/defaultData';

export function CommitteeAndTimelineSection() {
  return (
    <>
      {/* 3. Struktur Organisasi & Tim Panitia Pemilihan */}
      <section
        id="profil-panitia"
        className="py-14 border-b border-stone-200 bg-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono tracking-wider text-stone-500">
              Transparansi Penyelenggaraan
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
              Struktur Organisasi &amp; Tim Panitia Pemilihan
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Susunan penanggung jawab, pengawas, panitia inti tingkat desa, dan koordinator
              wilayah Pemilihan Ketua RW Se-Desa Karanggan Periode 2026–2031.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {COMMITTEE_STRUCTURE.map((section) => (
              <div
                key={section.group}
                className="bg-[#FBF9F5] border border-stone-200 rounded-lg p-6 space-y-4"
              >
                <h3 className="font-serif text-lg font-semibold text-stone-900 border-b border-stone-200 pb-2.5">
                  {section.group}
                </h3>
                <ul className="divide-y divide-stone-200/80">
                  {section.members.map((member) => (
                    <li
                      key={member.role}
                      className="py-3 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1"
                    >
                      <div>
                        <p className="text-sm font-semibold text-stone-900">{member.role}</p>
                        <p className="text-xs text-stone-500">{member.detail}</p>
                      </div>
                      <p className="text-sm font-medium text-[#1E3A8A] sm:text-right">
                        {member.name}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Jadwal & Tahapan Pemilihan (Timeline) */}
      <section
        id="jadwal-tahapan"
        className="py-14 border-b border-stone-200 bg-[#FBF9F5]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono tracking-wider text-stone-500">
              Alur &amp; Tenggat Pelaksanaan
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900">
              Jadwal &amp; Tahapan Pemilihan Ketua RW
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Enam tahapan resmi yang dilalui bakal calon, panitia pemilihan tingkat RW, dan
              Pemerintah Desa Karanggan hingga pelantikan Ketua RW terpilih.
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ELECTION_TIMELINE.map((item) => (
              <li
                key={item.step}
                className="bg-white border border-stone-200 rounded-lg p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-stone-500 border-b border-stone-100 pb-2">
                    <span className="font-semibold text-[#1E3A8A] tabular-nums">
                      Tahap {item.step}
                    </span>
                    <span>{item.period}</span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-stone-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
