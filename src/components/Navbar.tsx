import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PROFILE } from '../data/cvData';

interface NavLinkItem {
  href: string;
  label: string;
  id: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { href: '#perfil', label: 'Perfil', id: 'perfil' },
  { href: '#experiencia', label: 'Experiencia', id: 'experiencia' },
  { href: '#formacion', label: 'Formación', id: 'formacion' },
  { href: '#competencias', label: 'Competencias', id: 'competencias' },
  { href: '#contacto', label: 'Contacto', id: 'contacto' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('perfil');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
      const scrollPos = window.scrollY + 140;
      for (let i = NAV_LINKS.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(NAV_LINKS[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveId(NAV_LINKS[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs'
          : 'bg-white border-b border-slate-200/80'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zona 1: Marca personal en una sola línea */}
        <a
          href="#inicio"
          onClick={handleLinkClick}
          className="text-lg font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0 hover:text-[#1E56A0] transition-colors"
        >
          {PROFILE.shortName}
        </a>

        {/* Zona 2: Enlaces de navegación (4-5 enlaces limpios) */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#0B1F3A]'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 bottom-0 h-0.5 w-full bg-[#1E56A0] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zona 3: Acción principal + menú hamburguesa en móvil */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#contacto"
            className="hidden md:inline-flex items-center justify-center rounded-md bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#1E56A0] transition-colors duration-150"
          >
            Solicitar entrevista
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            className="inline-flex md:hidden items-center justify-center min-h-[44px] min-w-[44px] rounded-md border border-slate-200 text-[#0B1F3A] hover:bg-slate-50 transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Menú desplegable móvil */}
      {mobileOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Navegación móvil"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-4 shadow-lg"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={handleLinkClick}
                    className={`flex items-center min-h-[44px] rounded-md px-3 text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-slate-100 text-[#0B1F3A] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
            <li className="pt-2 mt-2 border-t border-slate-100">
              <a
                href="#contacto"
                onClick={handleLinkClick}
                className="flex items-center justify-center min-h-[44px] w-full rounded-md bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E56A0] transition-colors"
              >
                Solicitar entrevista
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
