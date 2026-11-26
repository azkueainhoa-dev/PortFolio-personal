import { PROFILE } from '../data/cvData';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#071426] text-slate-300 border-t border-white/10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="text-base font-bold text-white">{PROFILE.fullName}</p>
          <p className="text-xs sm:text-sm text-slate-400 italic">
            {PROFILE.headlineRole} · {PROFILE.postalCode} {PROFILE.city}
          </p>
        </div>

        <nav aria-label="Navegación pie de página" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <a href="#perfil" className="hover:text-white transition-colors">
            Perfil
          </a>
          <a href="#experiencia" className="hover:text-white transition-colors">
            Experiencia
          </a>
          <a href="#formacion" className="hover:text-white transition-colors">
            Formación
          </a>
          <a href="#competencias" className="hover:text-white transition-colors">
            Competencias
          </a>
          <a href="#contacto" className="hover:text-white transition-colors">
            Contacto
          </a>
        </nav>

        <p className="text-xs text-slate-400 tabular-nums">
          © {currentYear} {PROFILE.shortName}
        </p>
      </div>
    </footer>
  );
}
