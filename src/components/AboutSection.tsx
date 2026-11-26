import { PROFILE } from '../data/cvData';

export default function AboutSection() {
  return (
    <section
      id="perfil"
      aria-labelledby="perfil-heading"
      className="relative bg-[#F8FAFC] py-16 sm:py-20 lg:py-24 border-b border-slate-200"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Columna izquierda: título, resumen fiel y única fotografía de oficina administrativa sin personas */}
          <div className="lg:col-span-7 space-y-6" data-gsap-reveal>
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#1E56A0]">01. Perfil Profesional</p>
              <h2
                id="perfil-heading"
                className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]"
              >
                {PROFILE.headlineRole}{' '}
                <span className="italic font-semibold text-[#1E56A0]">
                  en Zarautz
                </span>
              </h2>
            </div>

            <div className="space-y-4 text-base text-slate-700 leading-relaxed">
              <p>
                Perfil orientado a <em className="italic font-medium text-[#0B1F3A]">{PROFILE.headlineRole}</em>,
                respaldado por formación como <strong className="font-semibold text-[#0B1F3A]">Licenciada en psicología</strong> (UPV,
                Donostia) y <strong className="font-semibold text-[#0B1F3A]">Técnico superior en educación infantil</strong> (Instituto Easo, Donostia).
              </p>
              <p>
                Experiencia en habilidades comunicativas para tratar con las personas, elaboración y
                redacción de informes, ordenación de documentos y tareas, planificación de agendas y
                coordinación con otros profesionales.
              </p>
            </div>

            <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="aspect-video w-full overflow-hidden bg-[#0B1F3A]">
                <img
                  src={PROFILE.officeImage}
                  alt="Oficina administrativa moderna ordenada en tonos blanco, gris oscuro y azul marino, sin personas"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="px-4 py-3 text-xs sm:text-sm text-slate-600 italic border-t border-slate-100">
                Ordenar documentos y tareas a realizar, elaboración de informes y planificación de agenda.
              </figcaption>
            </figure>
          </div>

          {/* Columna derecha: Idiomas y Otros Datos literales del CV */}
          <aside
            aria-label="Idiomas y otros datos"
            className="lg:col-span-5 space-y-8"
            data-gsap-reveal
          >
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[#0B1F3A]">Idiomas</h3>
                <ul className="mt-4 divide-y divide-slate-100">
                  {PROFILE.languages.map((lang) => (
                    <li
                      key={lang}
                      className="py-3 first:pt-0 last:pb-0 text-sm sm:text-base font-medium text-[#0B1F3A]"
                    >
                      {lang}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-200 pt-6">
                <h3 className="text-lg font-bold text-[#0B1F3A]">Otros datos</h3>
                <ul className="mt-4 divide-y divide-slate-100">
                  {PROFILE.otherDetails.map((item) => (
                    <li
                      key={item}
                      className="py-3 first:pt-0 last:pb-0 text-sm sm:text-base font-medium text-[#1E56A0]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
