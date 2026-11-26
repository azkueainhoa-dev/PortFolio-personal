import { useState } from 'react';
import { EXPERIENCES, type ExperienceItem } from '../data/cvData';

type CategoryFilter = 'Todas' | ExperienceItem['category'];

const FILTER_OPTIONS: CategoryFilter[] = [
  'Todas',
  'Educación',
  'Acción Social',
  'Administración y Servicios',
];

export default function ExperienceSection() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Todas');

  const filteredExperiences =
    selectedCategory === 'Todas'
      ? EXPERIENCES
      : EXPERIENCES.filter((item) => item.category === selectedCategory);

  return (
    <section
      id="experiencia"
      aria-labelledby="experiencia-heading"
      className="relative bg-white py-16 sm:py-20 lg:py-24 border-b border-slate-200"
    >
      {/* Objeto decorativo con parallax horizontal sutil en GSAP */}
      <div
        aria-hidden="true"
        data-gsap-parallax="0.12"
        className="pointer-events-none absolute right-6 top-20 hidden xl:block h-44 w-44 rounded-full border border-slate-200/70"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Cabecera de sección + filtros interactivos */}
        <div
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-slate-200"
          data-gsap-reveal
        >
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-semibold text-[#1E56A0]">02. Trayectoria Profesional</p>
            <h2
              id="experiencia-heading"
              className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]"
            >
              Experiencia laboral{' '}
              <span className="italic font-semibold text-[#1E56A0]">1999 – actualidad</span>
            </h2>
            <p className="text-base text-slate-600">
              Puestos desempeñados, entidades y fechas literales recogidos en el currículum vitae.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filtrar experiencia por ámbito"
            className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#F8FAFC] p-1 border border-slate-200 self-start"
          >
            {FILTER_OPTIONS.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={isActive}
                  className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#0B1F3A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Línea temporal con barra vertical animada por ScrollTrigger */}
        <div className="relative mt-10 pl-6 sm:pl-10">
          <div
            aria-hidden="true"
            className="absolute left-2 sm:left-3.5 top-2 bottom-2 w-px bg-slate-200"
          />
          <div
            aria-hidden="true"
            data-gsap-timeline-line
            className="absolute left-2 sm:left-3.5 top-2 bottom-2 w-0.5 bg-[#1E56A0] origin-top"
          />

          <div className="space-y-4" data-gsap-stagger-group>
            {filteredExperiences.map((exp) => (
              <article
                key={exp.id}
                data-gsap-stagger-item
                className="relative rounded-xl border border-slate-200 bg-white p-5 sm:p-6 hover:border-[#1E56A0]/50 transition-colors duration-150"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[22px] sm:-left-[31px] top-7 h-3 w-3 rounded-full border-2 border-[#0B1F3A] bg-white"
                />

                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <div className="space-y-1">
                    <h3 className="text-lg sm:text-xl font-bold text-[#0B1F3A]">{exp.role}</h3>
                    <p className="text-sm sm:text-base font-medium text-slate-700">
                      <span>{exp.organization}</span>
                      <span aria-hidden="true" className="mx-2 text-slate-400">
                        ·
                      </span>
                      <span className="italic text-slate-600">({exp.location})</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 shrink-0">
                    <time className="font-semibold text-[#1E56A0] tabular-nums">{exp.period}</time>
                    <span aria-hidden="true">·</span>
                    <span>{exp.category}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
