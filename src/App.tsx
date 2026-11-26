import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import ExperienceSection from './components/ExperienceSection';
import EducationSection from './components/EducationSection';
import CompetenciesSection from './components/CompetenciesSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !rootRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      // Entrada inicial del Hero
      gsap.from('[data-gsap-hero]', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Movimiento continuo suave de objetos geométricos flotantes
      gsap.utils.toArray<HTMLElement>('[data-gsap-float]').forEach((el) => {
        gsap.to(el, {
          y: -14,
          rotation: 6,
          duration: 4.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      // Parallax con scroll en objetos geométricos
      gsap.utils.toArray<HTMLElement>('[data-gsap-parallax]').forEach((el) => {
        const speed = Number(el.dataset.gsapParallax || '0.15');
        gsap.to(el, {
          y: () => speed * 180,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      });

      // Progreso de la línea temporal de experiencia
      const timelineLine = document.querySelector<HTMLElement>('[data-gsap-timeline-line]');
      if (timelineLine) {
        gsap.from(timelineLine, {
          scaleY: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '#experiencia',
            start: 'top 65%',
            end: 'bottom 75%',
            scrub: 0.6,
          },
        });
      }

      // Revelado de bloques principales al hacer scroll
      gsap.utils.toArray<HTMLElement>('[data-gsap-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.65,
          ease: 'power2.out',
          immediateRender: false,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });

      // Grupos escalonados al hacer scroll
      gsap.utils.toArray<HTMLElement>('[data-gsap-stagger-group]').forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>('[data-gsap-stagger-item]');
        if (items.length === 0) return;

        gsap.from(items, {
          y: 20,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power2.out',
          immediateRender: false,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="min-h-screen flex flex-col bg-white text-slate-800">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-[#0B1F3A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Saltar al contenido principal
      </a>

      <Navbar />

      <main id="contenido-principal" className="flex-1">
        <HeroSection />
        <AboutSection />
        <ExperienceSection />
        <EducationSection />
        <CompetenciesSection />
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
