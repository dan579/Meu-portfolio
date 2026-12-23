import React, { useState } from 'react';
import { FileText, Download, Loader2, BookOpen, Check } from 'lucide-react';
import { useContent } from '../../content/ContentProvider.tsx';
import { downloadResumePdf, downloadPortfolioPdf } from '../../pdf/pdfGenerator.ts';

interface PdfDownloadButtonsProps {
  variant?: 'admin' | 'public' | 'hero';
  className?: string;
}

export const PdfDownloadButtons: React.FC<PdfDownloadButtonsProps> = ({
  variant = 'public',
  className = '',
}) => {
  const content = useContent();
  const [loadingResume, setLoadingResume] = useState(false);
  const [loadingPortfolio, setLoadingPortfolio] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const handleDownloadResume = async () => {
    try {
      setLoadingResume(true);
      await downloadResumePdf(content);
      setDownloadSuccess('resume');
      setTimeout(() => setDownloadSuccess(null), 3000);
    } catch (err) {
      console.error('Erro ao gerar Currículo PDF:', err);
    } finally {
      setLoadingResume(false);
    }
  };

  const handleDownloadPortfolio = async () => {
    try {
      setLoadingPortfolio(true);
      await downloadPortfolioPdf(content);
      setDownloadSuccess('portfolio');
      setTimeout(() => setDownloadSuccess(null), 3000);
    } catch (err) {
      console.error('Erro ao gerar Portfólio PDF:', err);
    } finally {
      setLoadingPortfolio(false);
    }
  };

  if (variant === 'admin') {
    return (
      <div className={`bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] min-w-0 ${className}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5 min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold text-[#172033]">
              <Download className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span className="leading-snug">Exportação de Currículo e Portfólio em PDF</span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Documentos gerados no navegador no idioma ativo ({content.language.toUpperCase()}) com os dados atuais do portfólio.
            </p>
          </div>
          <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 shrink-0 self-start sm:self-auto whitespace-nowrap">
            Geração local
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Botão Currículo */}
          <button
            type="button"
            onClick={handleDownloadResume}
            disabled={loadingResume || loadingPortfolio}
            id="admin-download-resume-btn"
            className="w-full min-w-0 min-h-[64px] flex items-center justify-between gap-2 p-3.5 sm:p-4 rounded-xl bg-slate-50/70 hover:bg-blue-50/50 border border-slate-200 hover:border-[#2563EB]/40 transition-all duration-200 text-left group cursor-pointer disabled:opacity-50"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB] shrink-0">
                {loadingResume ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
                ) : downloadSuccess === 'resume' ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-[#172033] group-hover:text-[#2563EB] transition-colors leading-snug break-words">
                  Baixar Currículo (PDF)
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug break-words">
                  Formato ATS • Enxuto (até 2 págs)
                </p>
              </div>
            </div>
            <Download className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] transition-colors shrink-0" />
          </button>

          {/* Botão Portfólio */}
          <button
            type="button"
            onClick={handleDownloadPortfolio}
            disabled={loadingResume || loadingPortfolio}
            id="admin-download-portfolio-btn"
            className="w-full min-w-0 min-h-[64px] flex items-center justify-between gap-2 p-3.5 sm:p-4 rounded-xl bg-slate-50/70 hover:bg-cyan-50/50 border border-slate-200 hover:border-[#06B6D4]/50 transition-all duration-200 text-left group cursor-pointer disabled:opacity-50"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-[#0891B2] shrink-0">
                {loadingPortfolio ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#0891B2]" />
                ) : downloadSuccess === 'portfolio' ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <BookOpen className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-[#172033] group-hover:text-[#0891B2] transition-colors leading-snug break-words">
                  Baixar Portfólio (PDF)
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug break-words">
                  Visual completo • Cases e QR Code
                </p>
              </div>
            </div>
            <Download className="w-4 h-4 text-slate-400 group-hover:text-[#0891B2] transition-colors shrink-0" />
          </button>
        </div>
      </div>
    );
  }

  // Variant: Public / Contact
  return (
    <div className={`space-y-3 min-w-0 ${className}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Botão Currículo ATS */}
        <button
          type="button"
          onClick={handleDownloadResume}
          disabled={loadingResume || loadingPortfolio}
          id="public-download-resume-btn"
          className="w-full min-w-0 min-h-[60px] flex items-center justify-between gap-2 px-3.5 sm:px-4 py-3.5 rounded-xl bg-[#16161c] hover:bg-[#1c1c24] border border-slate-800/80 hover:border-blue-500/40 text-left transition-all duration-200 group cursor-pointer disabled:opacity-50 hover:-translate-y-0.5 shadow-sm"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0 group-hover:scale-105 transition-transform">
              {loadingResume ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : downloadSuccess === 'resume' ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white group-hover:text-blue-400 transition-colors leading-snug break-words">
                Currículo Tradicional (PDF)
              </div>
              <div className="text-[10px] text-slate-400 font-mono leading-snug break-words">
                Formato padrão ATS • 2 páginas
              </div>
            </div>
          </div>
          <Download className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-y-0.5 transition-all shrink-0" />
        </button>

        {/* Botão Portfólio Completo */}
        <button
          type="button"
          onClick={handleDownloadPortfolio}
          disabled={loadingResume || loadingPortfolio}
          id="public-download-portfolio-btn"
          className="w-full min-w-0 min-h-[60px] flex items-center justify-between gap-2 px-3.5 sm:px-4 py-3.5 rounded-xl bg-[#16161c] hover:bg-[#1c1c24] border border-slate-800/80 hover:border-emerald-500/40 text-left transition-all duration-200 group cursor-pointer disabled:opacity-50 hover:-translate-y-0.5 shadow-sm"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 group-hover:scale-105 transition-transform">
              {loadingPortfolio ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : downloadSuccess === 'portfolio' ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <BookOpen className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors leading-snug break-words">
                Portfólio Completo (PDF)
              </div>
              <div className="text-[10px] text-slate-400 font-mono leading-snug break-words">
                Com cases, arquitetura & QR Code
              </div>
            </div>
          </div>
          <Download className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-y-0.5 transition-all shrink-0" />
        </button>
      </div>
    </div>
  );
};
