import { ArrowDownRight, FileText, MapPin } from 'lucide-react';
import { PROFILE } from '../data/cvData';

export default function HeroSection() {
  return (
    <section
      id="inicio"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-white pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24 border-b border-slate-200"
    >
      {/* Objetos geométricos arquitectónicos animados con GSAP */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          data-gsap-float="slow"
          className="absolute -top-16 right-8 h-64 w-64 rounded-full border border-slate-200/80"
        />
        <div
          data-gsap-parallax="0.18"
          className="absolute top-24 right-[14%] hidden lg:block h-28 w-28 rotate-12 border border-[#1E56A0]/20 bg-[#F8FAFC]/80"
        />
        <div
          data-gsap-parallax="-0.14"
          className="absolute bottom-14 left-[4%] hidden md:block h-16 w-16 rounded-sm border border-[#0B1F3A]/15"
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Columna izquierda: Titular, resumen fiel al CV y CTA */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div
                data-gsap-hero
                className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-slate-600"
              >
                <span className="text-[#1E56A0] font-semibold">{PROFILE.headlineRole}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  {PROFILE.postalCode} {PROFILE.city}
                </span>
                <span aria-hidden="true">·</span>
                <span className="italic">Euskera EGA</span>
              </div>

              <h1
                id="hero-heading"
                data-gsap-hero
                className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-[#0B1F3A] leading-[1.08]"
              >
                {PROFILE.fullName}
                <span className="block mt-2 text-2xl sm:text-3xl font-semibold italic text-[#1E56A0]">
                  {PROFILE.headlineRole}
                </span>
              </h1>

              <p
                data-gsap-hero
                className="max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed"
              >
                Licenciada en psicología y Técnico superior en educación infantil, con experiencia
                laboral continuada desde 1999 hasta la actualidad en educación, acción social,
                recepción y atención a las personas.
              </p>
            </div>

            <div data-gsap-hero className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#contacto"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-md bg-[#0B1F3A] px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#1E56A0] transition-colors duration-150 whitespace-nowrap"
              >
                <span>Contactar</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={PROFILE.cvPdfPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-md border border-slate-300 bg-white px-5 py-3 text-sm sm:text-base font-medium text-[#0B1F3A] hover:border-[#0B1F3A] hover:bg-slate-50 transition-colors duration-150 whitespace-nowrap"
              >
                <FileText className="h-4 w-4 text-[#1E56A0]" aria-hidden="true" />
                <span>Ver currículum (PDF)</span>
              </a>
            </div>
          </div>

          {/* Columna derecha: Ficha con la fotografía del CV y datos literales */}
          <div data-gsap-hero className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="flex items-start gap-5">
                <div className="shrink-0 h-32 w-26 sm:h-36 sm:w-28 overflow-hidden rounded-lg border-2 border-[#0B1F3A] bg-white shadow-xs">
                  <img
                    src={PROFILE.portraitSrc}
                    alt="Fotografía de perfil de Ainhoa Azkue Odriozola"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0 space-y-1.5 pt-1">
                  <p className="text-lg font-bold text-[#0B1F3A] leading-snug">
                    {PROFILE.fullName}
                  </p>
                  <p className="text-sm font-semibold italic text-[#1E56A0]">
                    {PROFILE.headlineRole}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {PROFILE.postalCode} {PROFILE.city} · {PROFILE.phoneDisplay}
                  </p>
                </div>
              </div>

              <dl className="divide-y divide-slate-200 border-t border-slate-200 pt-4 text-sm">
                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="font-medium text-slate-500">Competencias digitales</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    Windows 11 · Microsoft 365
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="font-medium text-slate-500">Idiomas</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    Euskera EGA · Inglés nivel básico
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="font-medium text-slate-500">Otros datos</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right">
                    Discapacidad · Vehículo
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 pt-2.5">
                  <dt className="font-medium text-slate-500">Correo</dt>
                  <dd className="font-semibold text-[#0B1F3A] text-right break-all">
                    {PROFILE.email}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Franja inferior con hechos literales del currículum */}
        <dl
          data-gsap-stagger-group
          className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-slate-200 pt-8"
        >
          <div data-gsap-stagger-item className="space-y-1">
            <dt className="text-xs font-medium text-slate-500">Experiencia laboral</dt>
            <dd className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A] tabular-nums">
              1999 – actualidad
            </dd>
            <p className="text-xs text-slate-600 italic">Trayectoria registrada en CV</p>
          </div>

          <div data-gsap-stagger-item className="space-y-1">
            <dt className="text-xs font-medium text-slate-500">Idiomas</dt>
            <dd className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
              Euskera EGA
            </dd>
            <p className="text-xs text-slate-600 italic">Inglés nivel básico</p>
          </div>

          <div data-gsap-stagger-item className="space-y-1">
            <dt className="text-xs font-medium text-slate-500">Formación</dt>
            <dd className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
              Psicología
            </dd>
            <p className="text-xs text-slate-600 italic">Y Técnico sup. en educación infantil</p>
          </div>

          <div data-gsap-stagger-item className="space-y-1">
            <dt className="text-xs font-medium text-slate-500">Localidad</dt>
            <dd className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
              {PROFILE.city}
            </dd>
            <p className="text-xs text-slate-600 italic">
              {PROFILE.postalCode} · Vehículo propio
            </p>
          </div>
        </dl>
      </div>
    </section>
  );
}
