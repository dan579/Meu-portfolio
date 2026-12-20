import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from './AdminAuthContext.tsx';
import { ShieldAlert, LogOut, ArrowLeft, Lock } from 'lucide-react';

interface AdminAuthGuardProps {
  children: React.ReactNode;
}

export const AdminAuthGuard: React.FC<AdminAuthGuardProps> = ({ children }) => {
  const { user, loading, isAuthorized, logout } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F3F5F8] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium text-slate-600">Verificando autorização de acesso...</p>
        </div>
      </div>
    );
  }

  // Not authenticated -> redirect to login
  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Authenticated but unauthorized (Email mismatch: Rule of Single Account)
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#F3F5F8] text-[#172033] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl shadow-slate-900/5">
          <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>

          <div className="text-center space-y-1.5">
            <h1 className="font-display text-xl font-bold text-[#172033] tracking-tight">
              Acesso Não Autorizado
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              O painel de administração é restrito exclusivamente ao proprietário e contas autorizadas do portfólio.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2 text-slate-500">
              <span>Conta conectada</span>
              <span className="font-mono font-medium text-rose-700 truncate max-w-[210px]">{user.email}</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-slate-500 border-t border-slate-200 pt-2">
              <span>Permissão</span>
              <span className="text-rose-700 font-semibold">Não autorizada</span>
            </div>
          </div>

          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-[11px] text-rose-800 leading-normal flex items-start gap-2">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>
              <strong>Regra de Segurança:</strong> As políticas de RLS do banco PostgreSQL recusam qualquer operação de escrita de contas não autorizadas.
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              onClick={() => logout()}
              id="admin-unauthorized-logout-btn"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Desconectar Conta</span>
            </button>

            <a
              href="/"
              id="admin-unauthorized-back-btn"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#172033] text-xs font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Site Público</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated & Authorized
  return <>{children}</>;
};
