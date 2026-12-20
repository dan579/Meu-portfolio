import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Check, Loader2, AlertCircle, RefreshCw, X, Sparkles } from 'lucide-react';
import { generateLinkedInPost, LinkedInPostProjectInput } from '../../lib/linkedinPostGenerator.ts';

interface LinkedInPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: LinkedInPostProjectInput;
}

export const LinkedInPostModal: React.FC<LinkedInPostModalProps> = ({ isOpen, onClose, project }) => {
  const [language, setLanguage] = useState<'pt' | 'en'>('pt');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [postText, setPostText] = useState('');
  const [copied, setCopied] = useState(false);

  const runGenerateText = useCallback(
    async (lang: 'pt' | 'en') => {
      setLoading(true);
      setError(null);
      setCopied(false);
      try {
        const text = await generateLinkedInPost({ language: lang, project });
        setPostText(text);
      } catch (err: any) {
        setError(err?.message || 'Não foi possível gerar o post agora.');
      } finally {
        setLoading(false);
      }
    },
    [project]
  );

  useEffect(() => {
    if (isOpen) {
      setPostText('');
      setError(null);
      setLanguage('pt');
      runGenerateText('pt');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleLanguageChange = (lang: 'pt' | 'en') => {
    if (lang === language) return;
    setLanguage(lang);
    runGenerateText(lang);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(postText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Não foi possível copiar automaticamente. Selecione o texto manualmente.');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#172033]">Divulgar Projeto</h3>
              <p className="text-xs text-slate-500">
                Rascunho de post gerado por IA a partir dos dados deste projeto — revise antes de publicar
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-500 hover:text-[#172033] p-1.5 rounded-lg hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleLanguageChange('pt')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                language === 'pt'
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-[#172033] border border-slate-200'
              }`}
            >
              Português
            </button>
            <button
              type="button"
              onClick={() => handleLanguageChange('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                language === 'en'
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-slate-100 text-slate-600 hover:text-[#172033] border border-slate-200'
              }`}
            >
              English
            </button>

            <button
              type="button"
              onClick={() => runGenerateText(language)}
              disabled={loading}
              className="ml-auto px-3 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-50 border border-slate-200 text-[#2563EB] flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              <span>Gerar novamente</span>
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl px-3.5 py-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <textarea
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            placeholder={loading ? 'Gerando rascunho...' : 'O texto gerado aparecerá aqui — você pode editar livremente antes de copiar.'}
            disabled={loading}
            rows={12}
            className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3.5 py-3 text-xs text-[#172033] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 resize-y leading-relaxed"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[11px] text-slate-500 max-w-md">
              Rascunho gerado por IA. Revise fatos, tom e formatação antes de publicar.
            </p>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!postText || loading}
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs px-4 py-2 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copiado!' : 'Copiar texto'}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-3.5 border-t border-slate-200 bg-slate-50/70">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-[#172033] rounded-lg transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
