import { EDUCATION } from '../data/cvData';

export default function EducationSection() {
  return (
    <section
      id="formacion"
      aria-labelledby="formacion-heading"
      className="relative overflow-hidden bg-[#0B1F3A] py-16 sm:py-20 lg:py-24 text-white"
    >
      {/* Elementos geométricos con desplazamiento GSAP sobre fondo azul marino */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          data-gsap-parallax="-0.16"
          className="absolute -left-16 top-16 h-56 w-56 rounded-full border border-white/10"
        />
        <div
          data-gsap-float="slow"
          className="absolute right-12 bottom-10 hidden md:block h-24 w-24 rotate-45 border border-white/15"
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Columna izquierda: Cabecera + Acreditación EGA literal */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8" data-gsap-reveal>
            <div className="space-y-3">
              <p className="text-sm font-semibold text-sky-300">03. Formación</p>
              <h2
                id="formacion-heading"
                className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
              >
                Formación <span className="italic font-semibold text-sky-300">académica</span>
              </h2>
              <p className="text-base text-slate-300 leading-relaxed">
                Titulaciones oficiales e idiomas recogidos en el currículum vitae.
              </p>
            </div>

            <article className="rounded-xl border border-white/15 bg-[#071426]/80 p-6 sm:p-8 space-y-2">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-bold text-white">Idiomas</h3>
                <span className="text-lg font-bold tracking-tight text-sky-300 shrink-0 italic">
                  Euskera EGA
                </span>
              </div>
              <p className="text-sm text-slate-300">Inglés nivel básico</p>
            </article>
          </div>

          {/* Columna derecha: Tarjetas académicas literales */}
          <div className="lg:col-span-7 flex flex-col justify-center gap-6" data-gsap-stagger-group>
            {EDUCATION.map((edu) => (
              <article
                key={edu.id}
                data-gsap-stagger-item
                className="rounded-xl border border-white/15 bg-[#132D52]/80 p-6 sm:p-8 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs sm:text-sm font-semibold text-sky-300 tabular-nums">
                    <time>{edu.year}</time>
                  </span>
                  <span className="text-xs sm:text-sm text-slate-300 italic">
                    {edu.institution} ({edu.location})
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-white">{edu.degree}</h3>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
