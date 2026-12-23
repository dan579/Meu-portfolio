import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../admin/AdminAuthContext.tsx';
import {
  Lock,
  ArrowLeft,
  AlertCircle,
  Mail,
  KeyRound,
  LogIn,
  Eye,
  EyeOff,
  Database,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo.tsx';

export const AdminLoginPage: React.FC = () => {
  const { user, isAuthorized, isConfigured, loginWithPassword } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // If already authenticated and authorized, redirect to /admin
  useEffect(() => {
    if (user && isAuthorized) {
      const origin = (location.state as any)?.from?.pathname || '/admin';
      navigate(origin, { replace: true });
    }
  }, [user, isAuthorized, navigate, location]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg('Por favor, informe seu e-mail e sua senha de administrador.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const { data, error } = await loginWithPassword(cleanEmail, password);

    if (error) {
      if (error.message?.includes('Invalid login credentials') || error.message?.includes('invalid_grant')) {
        setErrorMsg('E-mail ou senha incorretos. Verifique suas credenciais.');
      } else {
        setErrorMsg(error.message || 'Falha ao autenticar com e-mail e senha.');
      }
      setLoading(false);
      return;
    }

    if (data?.session) {
      const origin = (location.state as any)?.from?.pathname || '/admin';
      navigate(origin, { replace: true });
    } else {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#172033] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 grid lg:grid-cols-12">
        {/* Left Navy Brand Column */}
        <div className="lg:col-span-5 bg-[#172033] text-white p-6 sm:p-10 flex flex-col justify-between gap-6 sm:gap-8">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <BrandLogo surface="dark" className="w-7 h-7 object-contain" />
              </div>
              <div>
                <p className="font-display text-sm font-bold tracking-tight text-white">
                  Interactive CV
                </p>
                <p className="text-[11px] font-medium text-[#06B6D4]">
                  DS Sistemas & Soluções
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="font-display text-2xl font-bold tracking-tight text-white leading-snug">
                Painel de gestão do currículo e portfólio
              </h1>
              <p className="text-xs leading-relaxed text-slate-300">
                Gerencie perfil, trajetória profissional, projetos, infraestrutura, competências bilíngues e biblioteca de mídia em um ambiente centralizado.
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5 text-xs">
            <div className="flex items-start gap-2.5 text-slate-300">
              <Lock className="w-4 h-4 shrink-0 text-[#06B6D4] mt-0.5" />
              <p className="text-[11px] leading-relaxed">
                Acesso autenticado protegido por Row Level Security (RLS) no Supabase para contas autorizadas.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <Database className="w-3.5 h-3.5 text-[#06B6D4]" />
              <span>{isConfigured ? 'Supabase conectado' : 'Configuração do Supabase pendente'}</span>
            </div>
          </div>
        </div>

        {/* Right Sign-in Form Column */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6 sm:gap-8">
          <div className="space-y-6">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2563EB]">
                Área restrita
              </p>
              <h2 className="font-display text-xl font-bold text-[#172033]">
                Entrar no painel administrativo
              </h2>
              <p className="text-xs text-slate-500">
                Informe suas credenciais de administrador para continuar.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-800 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#172033] block">
                  E-mail do administrador
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu.email@exemplo.com"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 rounded-xl text-base sm:text-sm text-[#172033] placeholder:text-slate-400 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#172033] block">
                  Senha de acesso
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full pl-10 pr-12 py-2.5 bg-white border border-slate-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 rounded-xl text-base sm:text-sm text-[#172033] placeholder:text-slate-400 focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 min-w-[44px] flex items-center justify-center text-slate-400 hover:text-[#172033] transition-colors cursor-pointer"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                id="login-submit-btn"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                <span>{loading ? 'Autenticando...' : 'Entrar no painel'}</span>
              </button>
            </form>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-[#2563EB] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao site público</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
