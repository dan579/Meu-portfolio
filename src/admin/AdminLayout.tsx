import React, { useEffect, useMemo, useState } from 'react';
import { Outlet, NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from './AdminAuthContext.tsx';
import {
  LayoutDashboard,
  User,
  Briefcase,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Server,
  Layers,
  Sparkles,
  Image as ImageIcon,
  FileDown,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
  Database,
} from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo.tsx';

interface NavItemConfig {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
  external?: boolean;
  hash?: string;
}

interface NavGroupConfig {
  title: string;
  items: NavItemConfig[];
}

const ROUTE_META: Record<string, { title: string; section: string }> = {
  '/admin': { title: 'Dashboard', section: 'Visão Geral' },
  '/admin/perfil': { title: 'Perfil profissional', section: 'Meu Currículo' },
  '/admin/experiencia': { title: 'Carreira', section: 'Meu Currículo' },
  '/admin/projetos': { title: 'Projetos', section: 'Meu Currículo' },
  '/admin/infraestrutura': { title: 'Infraestrutura', section: 'Meu Currículo' },
  '/admin/competencias': { title: 'Competências', section: 'Meu Currículo' },
  '/admin/media': { title: 'Biblioteca de mídia', section: 'Recursos' },
};

const SIDEBAR_STORAGE_KEY = 'interactive_cv_admin_sidebar_collapsed';

export const AdminLayout: React.FC = () => {
  const { user, adminEmail, isConfigured, logout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // Ignore storage write errors
    }
  }, [collapsed]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const handlePdfNav = () => {
    setMobileMenuOpen(false);
    if (location.pathname === '/admin') {
      const target = document.getElementById('pdf-export');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    navigate('/admin#pdf-export');
  };

  const navGroups: NavGroupConfig[] = useMemo(
    () => [
      {
        title: 'Visão Geral',
        items: [
          {
            to: '/admin',
            label: 'Dashboard',
            icon: LayoutDashboard,
            end: true,
          },
        ],
      },
      {
        title: 'Meu Currículo',
        items: [
          {
            to: '/admin/perfil',
            label: 'Perfil profissional',
            icon: User,
          },
          {
            to: '/admin/experiencia',
            label: 'Carreira',
            icon: Briefcase,
          },
          {
            to: '/admin/projetos',
            label: 'Projetos',
            icon: Layers,
          },
          {
            to: '/admin/infraestrutura',
            label: 'Infraestrutura',
            icon: Server,
          },
          {
            to: '/admin/competencias',
            label: 'Competências',
            icon: Sparkles,
          },
        ],
      },
      {
        title: 'Recursos',
        items: [
          {
            to: '/admin/media',
            label: 'Biblioteca de mídia',
            icon: ImageIcon,
          },
          {
            to: '/admin#pdf-export',
            label: 'Currículo PDF',
            icon: FileDown,
            hash: '#pdf-export',
          },
          {
            to: '/',
            label: 'Visualizar site',
            icon: ExternalLink,
            external: true,
          },
        ],
      },
    ],
    []
  );

  const currentMeta = ROUTE_META[location.pathname] || {
    title: 'Painel',
    section: 'Admin',
  };

  const displayEmail = user?.email || adminEmail || 'Administrador';
  const userInitial = displayEmail.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#172033] flex">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F172A]/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Dark Navy Sidebar (Desktop collapsible + Mobile drawer) */}
      <aside
        id="admin-mobile-sidebar"
        role={mobileMenuOpen ? 'dialog' : undefined}
        aria-modal={mobileMenuOpen ? true : undefined}
        aria-label={mobileMenuOpen ? 'Menu de navegação administrativa' : undefined}
        className={`fixed inset-y-0 left-0 z-50 flex max-w-[85vw] flex-col bg-[#172033] text-slate-200 border-r border-white/10 transition-all duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:max-w-none shrink-0 ${
          mobileMenuOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64 lg:translate-x-0'
        } ${collapsed ? 'lg:w-[76px]' : 'lg:w-64'}`}
      >
        {/* Brand Header */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-white/10 ${
            collapsed ? 'lg:justify-center lg:px-2 px-4 justify-between' : 'justify-between px-4'
          }`}
        >
          <Link
            to="/admin"
            className={`flex items-center gap-2.5 min-w-0 ${collapsed ? 'lg:justify-center' : ''}`}
            title="Interactive CV — Painel"
          >
            <BrandLogo
              surface="dark"
              className="h-8 w-8 shrink-0 object-contain"
            />
            <div className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
              <span className="block truncate font-display text-sm font-bold tracking-tight text-white">
                Interactive CV
              </span>
              <span className="block truncate text-[11px] font-medium text-[#06B6D4]">
                Painel Administrativo
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="hidden rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:inline-flex"
              aria-label="Recolher barra lateral"
              title="Recolher menu"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Navegação administrativa">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <div
                className={`px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400 ${
                  collapsed ? 'lg:hidden' : ''
                }`}
              >
                {group.title}
              </div>
              {collapsed && (
                <div className="hidden lg:block mx-3 my-2 border-t border-white/10 first:hidden" />
              )}

              {group.items.map((item) => {
                const Icon = item.icon;
                const baseClasses = `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all ${
                  collapsed ? 'lg:justify-center lg:px-0' : ''
                }`;

                if (item.external) {
                  return (
                    <a
                      key={item.label}
                      href={item.to}
                      target="_blank"
                      rel="noreferrer"
                      title={collapsed ? item.label : undefined}
                      className={`${baseClasses} text-slate-300 hover:bg-white/8 hover:text-white`}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0 text-slate-400 transition-colors group-hover:text-[#06B6D4]" />
                      <span className={`truncate flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
                        {item.label}
                      </span>
                      <span className={`text-[10px] text-slate-500 ${collapsed ? 'lg:hidden' : ''}`}>
                        ↗
                      </span>
                    </a>
                  );
                }

                if (item.hash) {
                  const isActiveHash = location.pathname === '/admin' && location.hash === item.hash;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={handlePdfNav}
                      title={collapsed ? item.label : undefined}
                      className={`w-full text-left cursor-pointer ${baseClasses} ${
                        isActiveHash
                          ? 'bg-[#2563EB] text-white shadow-sm'
                          : 'text-slate-300 hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 ${
                          isActiveHash ? 'text-white' : 'text-slate-400 group-hover:text-white'
                        }`}
                      />
                      <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>
                        {item.label}
                      </span>
                    </button>
                  );
                }

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) => {
                      const activeWithoutHash = isActive && !(item.to === '/admin' && location.hash === '#pdf-export');
                      return `${baseClasses} ${
                        activeWithoutHash
                          ? 'bg-[#2563EB] text-white font-semibold shadow-sm'
                          : 'text-slate-300 hover:bg-white/8 hover:text-white'
                      }`;
                    }}
                  >
                    {({ isActive }) => {
                      const activeWithoutHash = isActive && !(item.to === '/admin' && location.hash === '#pdf-export');
                      return (
                        <>
                          <Icon
                            className={`h-[18px] w-[18px] shrink-0 ${
                              activeWithoutHash ? 'text-white' : 'text-slate-400 group-hover:text-white'
                            }`}
                          />
                          <span className={`truncate ${collapsed ? 'lg:hidden' : ''}`}>
                            {item.label}
                          </span>
                        </>
                      );
                    }}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="shrink-0 border-t border-white/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2.5">
          {collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="hidden lg:flex w-full items-center justify-center rounded-xl py-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Expandir barra lateral"
              title="Expandir menu"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}

          {/* Account & Connection Info */}
          <div
            className={`rounded-xl bg-white/5 border border-white/10 ${
              collapsed ? 'lg:p-2 lg:flex lg:justify-center p-3' : 'p-3'
            }`}
            title={displayEmail}
          >
            <div className={`flex items-center gap-2.5 ${collapsed ? 'lg:justify-center' : ''}`}>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563EB]/25 text-xs font-bold text-[#60A5FA] border border-[#2563EB]/40">
                {userInitial}
              </div>
              <div className={`min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
                <p className="truncate text-xs font-semibold text-white">
                  {displayEmail}
                </p>
                <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Database className="h-3 w-3 text-[#06B6D4]" />
                  <span>{isConfigured ? 'Supabase ativo' : 'Modo local'}</span>
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            id="admin-sidebar-logout-btn"
            title={collapsed ? 'Sair da conta' : undefined}
            className={`w-full flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer ${
              collapsed ? 'lg:px-0' : ''
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className={collapsed ? 'lg:hidden' : ''}>Sair da conta</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Top Header */}
        <header className="sticky top-0 z-30 flex min-h-16 shrink-0 items-center justify-between gap-2 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-sm sm:gap-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#172033] transition-colors hover:bg-slate-50 lg:hidden"
              aria-label="Abrir menu de navegação"
              aria-expanded={mobileMenuOpen}
              aria-controls="admin-mobile-sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <span>Admin</span>
                <ChevronRight className="h-3 w-3 text-slate-400" />
                <span>{currentMeta.section}</span>
                {location.pathname !== '/admin' && (
                  <>
                    <ChevronRight className="h-3 w-3 text-slate-400" />
                    <span className="text-[#172033]">{currentMeta.title}</span>
                  </>
                )}
              </div>
              <p className="truncate font-display text-sm font-bold text-[#172033] sm:text-[15px]">
                {currentMeta.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#172033] transition-colors hover:border-[#2563EB]/40 hover:text-[#2563EB]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Ver site</span>
            </a>

            <div className="hidden md:flex items-center gap-2 border-l border-slate-200 pl-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#172033] text-xs font-bold text-white">
                {userInitial}
              </div>
              <div className="max-w-[160px] text-left">
                <p className="truncate text-xs font-semibold text-[#172033] leading-tight">
                  {displayEmail.split('@')[0]}
                </p>
                <p className="text-[10px] font-medium text-slate-500 leading-tight">
                  {isConfigured ? 'Conectado' : 'Local'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Sair"
              className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer sm:h-9 sm:min-w-0"
              aria-label="Sair da conta"
            >
              <LogOut className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 min-w-0 w-full max-w-[1320px] mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
