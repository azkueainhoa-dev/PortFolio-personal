import { DIGITAL_SKILLS, WORK_COMPETENCIES } from '../data/cvData';

export default function CompetenciesSection() {
  return (
    <section
      id="competencias"
      aria-labelledby="competencias-heading"
      className="relative bg-[#F8FAFC] py-16 sm:py-20 lg:py-24 border-b border-slate-200"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2 pb-10 border-b border-slate-200" data-gsap-reveal>
          <p className="text-sm font-semibold text-[#1E56A0]">04. Competencias</p>
          <h2
            id="competencias-heading"
            className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]"
          >
            Competencias digitales{' '}
            <span className="italic font-semibold text-[#1E56A0]">y laborales</span>
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Competencias Digitales (Columna izquierda) */}
          <div className="lg:col-span-4 space-y-4" data-gsap-stagger-group>
            <h3 className="text-lg font-bold text-[#0B1F3A]">Competencias digitales</h3>
            <div className="space-y-4">
              {DIGITAL_SKILLS.map((skill) => (
                <article
                  key={skill}
                  data-gsap-stagger-item
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <p className="text-sm sm:text-base font-semibold text-[#0B1F3A] leading-relaxed">
                    {skill}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Competencias Laborales (Columna derecha, cuadrícula editorial numerada) */}
          <div className="lg:col-span-8 space-y-4" data-gsap-stagger-group>
            <h3 className="text-lg font-bold text-[#0B1F3A]">Competencias laborales</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {WORK_COMPETENCIES.map((comp) => (
                <article
                  key={comp.index}
                  data-gsap-stagger-item
                  className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-2 hover:border-[#1E56A0]/40 transition-colors"
                >
                  <p className="text-xs font-bold text-[#1E56A0] tabular-nums">
                    {comp.index}.
                  </p>
                  <h4 className="text-base font-bold text-[#0B1F3A] leading-snug">
                    {comp.title}
                  </h4>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
