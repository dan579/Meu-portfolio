import React, { useState } from 'react';
import { ProjectGalleryItem } from '../../content/types.ts';
import { CheckCircle2, Image as ImageIcon, Maximize2, X } from 'lucide-react';

interface MockupVisualizerProps {
  item: ProjectGalleryItem;
  projectSlug: string;
}

export const MockupVisualizer: React.FC<MockupVisualizerProps> = ({ item, projectSlug }) => {
  const [imageError, setImageError] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const hasImage = Boolean(item.imageUrl && !imageError);

  return (
    <>
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 transition-all duration-300 hover:border-[#0877E8] flex flex-col justify-between space-y-4 shadow-xs hover:shadow-md min-w-0">
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1.5 min-w-0">
            <h4 className="font-heading text-sm font-bold text-[#061B3A] leading-snug tracking-tight min-w-0 flex-1 break-words">
              {item.title}
            </h4>
            {hasImage && (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="text-slate-400 hover:text-[#0877E8] p-1.5 min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                title="Ampliar visualização"
                aria-label="Ampliar visualização"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed break-words">{item.description}</p>
        </div>

        {/* Mockup Frame */}
        <div className="bg-[#061B3A] border border-slate-200 rounded-xl overflow-hidden flex flex-col shadow-inner min-w-0">
          {/* Header bar / Window Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-3.5 py-2 bg-[#09152a] border-b border-white/10 min-w-0">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <div className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
              <div className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
              <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-[10px] text-slate-300 font-mono ml-1.5 sm:ml-2 truncate min-w-0 max-w-full sm:max-w-xs">
                {projectSlug === 'operis'
                  ? 'operis.app/console'
                  : projectSlug === 'sistema-agendamento-unifenas'
                  ? 'agendamento.unifenas.br'
                  : 'interactive-cv.preview'}
              </span>
            </div>
            <span className="text-[9px] font-mono font-bold text-[#00D4E8] bg-white/10 border border-white/10 px-2 py-0.5 rounded uppercase tracking-wider shrink-0 whitespace-nowrap">
              {hasImage ? 'Screenshot Real' : 'Mockup Blueprint'}
            </span>
          </div>

          {/* Body Content: Real Image or Blueprint Frame */}
          {hasImage ? (
            <div
              className="relative group cursor-pointer bg-[#061B3A] flex items-center justify-center min-h-[140px] sm:min-h-[180px] max-h-[280px] w-full overflow-hidden"
              onClick={() => setIsModalOpen(true)}
            >
              <img
                src={item.imageUrl}
                alt={item.caption || item.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white text-xs font-semibold backdrop-blur-xs">
                <Maximize2 className="w-4 h-4 text-[#00D4E8]" />
                <span>Clique para ampliar</span>
              </div>
            </div>
          ) : (
            <div className="p-4 sm:p-6 py-8 sm:py-10 bg-[#061B3A] font-mono text-xs flex flex-col items-center justify-center text-slate-300 text-center space-y-2">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#00D4E8] shrink-0">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div className="space-y-0.5 max-w-xs min-w-0 break-words">
                <span className="text-white text-[11px] font-bold block">{item.title}</span>
                <span className="text-[10px] text-slate-300 block">{item.caption}</span>
              </div>
            </div>
          )}
        </div>

        {/* Caption */}
        <div className="text-[11px] text-[#64748B] font-mono italic pt-2 border-t border-slate-100 flex items-start sm:items-center gap-1.5 min-w-0">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#0877E8] shrink-0 mt-0.5 sm:mt-0" />
          <span className="line-clamp-2 sm:line-clamp-1 leading-snug min-w-0 break-words">{item.caption}</span>
        </div>
      </div>

      {/* Fullscreen Image Preview Modal */}
      {isModalOpen && hasImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setIsModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
        >
          <div
            className="bg-[#061B3A] border border-white/20 rounded-2xl max-w-5xl w-full max-h-[90dvh] sm:max-h-[90vh] overflow-hidden flex flex-col shadow-2xl text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-white/10 bg-[#041226] shrink-0">
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-white font-heading leading-snug break-words">{item.title}</h3>
                <p className="text-xs text-slate-300 leading-snug break-words mt-0.5">{item.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-300 hover:text-white p-2 min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                aria-label="Fechar visualização"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 sm:p-4 overflow-auto flex-1 min-h-0 bg-black/80 flex items-center justify-center">
              <img
                src={item.imageUrl}
                alt={item.caption || item.title}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[calc(90dvh-96px)] sm:max-h-[75vh] object-contain rounded-lg border border-white/15"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
