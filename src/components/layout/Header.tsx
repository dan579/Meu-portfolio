import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useProfile, useLanguage, useUILabels } from '../../content/ContentProvider.tsx';
import { Menu, X, ArrowUpRight, Mail } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo.tsx';

const DEFAULT_HEADER_HEIGHT = 72;

export const Header: React.FC = () => {
  const profile = useProfile();
  const { language, setLanguage } = useLanguage();
  const labels = useUILabels();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerBottom, setHeaderBottom] = useState(DEFAULT_HEADER_HEIGHT);
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const updateHeaderBottom = useCallback(() => {
    if (headerRef.current) {
      const rect = headerRef.current.getBoundingClientRect();
      setHeaderBottom(Math.max(0, Math.round(rect.bottom)));
    }
  }, []);

  const navItems = [
    { path: '/', label: language === 'pt' ? 'Início' : 'Home' },
    { path: '/sobre', label: labels.nav.about },
    { path: '/experiencia', label: labels.nav.experience },
    { path: '/infraestrutura', label: language === 'pt' ? 'Competências' : 'Skills & Infra' },
    { path: '/projetos', label: labels.nav.projects },
    { path: '/contato', label: labels.nav.contact },
  ];

  // Close mobile menu automatically on route change
  useEffect(() => {
    closeMobileMenu();
  }, [location.pathname, closeMobileMenu]);

  // Lock body scroll, handle Escape key, keep drawer aligned below header, and close on lg+
  useEffect(() => {
    if (!mobileMenuOpen) return;

    updateHeaderBottom();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMobileMenu();
        menuButtonRef.current?.focus();
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        closeMobileMenu();
        return;
      }
      updateHeaderBottom();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileMenuOpen, closeMobileMenu, updateHeaderBottom]);

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs transition-colors"
      >
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-[4.5rem] py-2">
            {/* Brand / Logo + Professional Identity */}
            <Link
              to="/"
              className="flex items-center gap-2.5 sm:gap-3.5 group select-none py-1 min-w-0 flex-1 lg:flex-initial"
              aria-label="Daniel Santos da Silva - Página Inicial"
            >
              {/* DS Monogram Mark (Light Surface) */}
              <div className="relative shrink-0">
                <BrandLogo
                  surface="light"
                  className="w-9 h-9 sm:w-10 sm:h-10 object-contain transition-transform duration-200 group-hover:scale-105"
                />
              </div>

              {/* Name and Professional Subtitle */}
              <div className="flex flex-col justify-center min-w-0">
                <span className="font-heading font-extrabold text-sm sm:text-lg text-[#061B3A] tracking-tight leading-tight group-hover:text-[#0877E8] transition-colors truncate">
                  {profile.name}
                </span>
                <span className="text-[11px] sm:text-xs text-[#64748B] font-medium leading-snug mt-0.5 truncate">
                  {language === 'pt'
                    ? 'Infraestrutura & Suporte Técnico • Sistemas e Automação'
                    : 'Infrastructure & Technical Support • Systems and Automation'}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav
              className="hidden lg:flex items-center gap-1 xl:gap-2 shrink-0"
              aria-label="Navegação principal"
            >
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `relative px-2.5 xl:px-3.5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all duration-150 ${
                      isActive
                        ? 'text-[#0877E8] bg-[#0877E8]/8'
                        : 'text-[#253247] hover:text-[#0877E8] hover:bg-slate-100/70'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <span className="flex items-center gap-1.5">
                      {item.label}
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0877E8]" />
                      )}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Right Action Tools (Desktop only — avoids duplication between sm and lg) */}
            <div className="hidden lg:flex items-center gap-3 shrink-0">
              {/* Language Switcher */}
              <div
                className="inline-flex items-center p-0.5 rounded-lg bg-[#F3F6FA] border border-slate-200"
                role="group"
                aria-label={language === 'pt' ? 'Seletor de idioma' : 'Language selector'}
              >
                <button
                  type="button"
                  onClick={() => setLanguage('pt')}
                  className={`px-2.5 py-1 text-xs font-mono font-bold rounded-md transition-all cursor-pointer ${
                    language === 'pt'
                      ? 'bg-white text-[#0877E8] shadow-xs'
                      : 'text-[#64748B] hover:text-[#253247]'
                  }`}
                  aria-pressed={language === 'pt'}
                >
                  PT
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2.5 py-1 text-xs font-mono font-bold rounded-md transition-all cursor-pointer ${
                    language === 'en'
                      ? 'bg-white text-[#0877E8] shadow-xs'
                      : 'text-[#64748B] hover:text-[#253247]'
                  }`}
                  aria-pressed={language === 'en'}
                >
                  EN
                </button>
              </div>

              {/* Direct Contact Button */}
              <Link
                to="/contato"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#0877E8] hover:bg-[#0766c6] text-white text-xs font-bold whitespace-nowrap transition-all shadow-xs hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>{language === 'pt' ? 'Fale Comigo' : 'Get in Touch'}</span>
              </Link>
            </div>

            {/* Mobile & Tablet Controls (< 1024px) */}
            <div className="flex items-center gap-1.5 sm:gap-2 lg:hidden shrink-0">
              {/* Compact Language Toggle */}
              <button
                type="button"
                onClick={() => setLanguage(language === 'pt' ? 'en' : 'pt')}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg bg-[#F3F6FA] border border-slate-200 px-2.5 text-xs font-mono font-bold text-[#0877E8] hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label={
                  language === 'pt'
                    ? 'Alternar idioma para inglês'
                    : 'Switch language to Portuguese'
                }
                title={language === 'pt' ? 'Trocar idioma para EN' : 'Switch language to PT'}
              >
                {language.toUpperCase()}
              </button>

              {/* Menu Toggle Button */}
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[#253247] hover:text-[#0877E8] hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label={
                  mobileMenuOpen
                    ? language === 'pt'
                      ? 'Fechar menu de navegação'
                      : 'Close navigation menu'
                    : language === 'pt'
                    ? 'Abrir menu de navegação'
                    : 'Open navigation menu'
                }
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation-drawer"
                aria-haspopup="dialog"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer rendered outside <header> to avoid backdrop-filter fixed containing block */}
      {mobileMenuOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={language === 'pt' ? 'Menu de navegação' : 'Navigation menu'}
            className="lg:hidden fixed inset-x-0 bottom-0 z-[55] flex flex-col"
            style={{ top: `${headerBottom}px` }}
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
              onClick={closeMobileMenu}
              aria-hidden="true"
            />

            {/* Panel */}
            <div
              className="relative z-10 w-full bg-white border-b border-slate-200 shadow-xl px-4 sm:px-6 py-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4 max-h-full overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Navigation Links */}
              <nav
                className="space-y-1"
                aria-label={language === 'pt' ? 'Links de navegação' : 'Navigation links'}
              >
                {navItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={closeMobileMenu}
                    className={({ isActive }) =>
                      `flex items-center justify-between min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#0877E8]/10 text-[#0877E8] font-bold'
                          : 'text-[#253247] hover:bg-slate-100'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 text-slate-400" />
                  </NavLink>
                ))}
              </nav>

              {/* Language Switcher and Contact CTA in Mobile */}
              <div className="pt-4 border-t border-slate-200 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                  <span className="text-xs font-semibold text-[#64748B]">
                    {language === 'pt' ? 'Idioma da interface' : 'Interface language'}:
                  </span>
                  <div
                    className="inline-flex w-full sm:w-auto rounded-lg bg-[#F3F6FA] border border-slate-200 p-0.5"
                    role="group"
                    aria-label={language === 'pt' ? 'Selecionar idioma' : 'Select language'}
                  >
                    <button
                      type="button"
                      onClick={() => setLanguage('pt')}
                      aria-pressed={language === 'pt'}
                      className={`flex-1 sm:flex-initial min-h-[40px] px-3 py-1.5 text-xs font-mono font-bold rounded-md transition-colors cursor-pointer ${
                        language === 'pt'
                          ? 'bg-white text-[#0877E8] shadow-xs'
                          : 'text-slate-500 hover:text-[#253247]'
                      }`}
                    >
                      Português (PT)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage('en')}
                      aria-pressed={language === 'en'}
                      className={`flex-1 sm:flex-initial min-h-[40px] px-3 py-1.5 text-xs font-mono font-bold rounded-md transition-colors cursor-pointer ${
                        language === 'en'
                          ? 'bg-white text-[#0877E8] shadow-xs'
                          : 'text-slate-500 hover:text-[#253247]'
                      }`}
                    >
                      English (EN)
                    </button>
                  </div>
                </div>

                <Link
                  to="/contato"
                  onClick={closeMobileMenu}
                  className="w-full min-h-[44px] flex items-center justify-center gap-2 py-3 rounded-[10px] bg-[#0877E8] hover:bg-[#0766c6] text-white text-sm font-bold shadow-sm transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>{language === 'pt' ? 'Entrar em Contato' : 'Get in Touch'}</span>
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

