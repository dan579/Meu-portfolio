import React, { useState } from 'react';
import { Columns2, Eye, Maximize2, Minimize2, PenLine } from 'lucide-react';

export interface AdminSplitEditorLayoutProps {
  editor: React.ReactNode;
  preview: React.ReactNode;
  editorLabel?: string;
  previewLabel?: string;
  defaultShowPreview?: boolean;
  className?: string;
}

/**
 * Reusable HYBRID / SPLIT editing scaffold.
 * Desktop: editor column + toggleable/expandable preview column.
 * Mobile: clean tab switcher between Editar and Pré-visualizar.
 * Intended for progressive adoption by module editors without duplicating public views.
 */
export const AdminSplitEditorLayout: React.FC<AdminSplitEditorLayoutProps> = ({
  editor,
  preview,
  editorLabel = 'Editar',
  previewLabel = 'Pré-visualizar',
  defaultShowPreview = true,
  className = '',
}) => {
  const [mobileTab, setMobileTab] = useState<'editor' | 'preview'>('editor');
  const [showPreview, setShowPreview] = useState(defaultShowPreview);
  const [previewExpanded, setPreviewExpanded] = useState(false);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Mobile tab switcher */}
      <div className="flex items-center justify-between gap-2 lg:hidden">
        <div className="inline-flex w-full rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setMobileTab('editor')}
            className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              mobileTab === 'editor'
                ? 'bg-[#172033] text-white'
                : 'text-slate-600 hover:text-[#172033]'
            }`}
          >
            <PenLine className="h-3.5 w-3.5 shrink-0" />
            {editorLabel}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              mobileTab === 'preview'
                ? 'bg-[#172033] text-white'
                : 'text-slate-600 hover:text-[#172033]'
            }`}
          >
            <Eye className="h-3.5 w-3.5 shrink-0" />
            {previewLabel}
          </button>
        </div>
      </div>

      {/* Desktop split controls */}
      <div className="hidden items-center justify-end gap-2 lg:flex">
        <button
          type="button"
          onClick={() => {
            setShowPreview((prev) => !prev);
            if (showPreview) setPreviewExpanded(false);
          }}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            showPreview
              ? 'border-[#2563EB]/30 bg-blue-50 text-[#1D4ED8]'
              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-[#172033]'
          }`}
        >
          <Columns2 className="h-3.5 w-3.5" />
          {showPreview ? 'Ocultar prévia' : 'Mostrar prévia'}
        </button>
        {showPreview && (
          <button
            type="button"
            onClick={() => setPreviewExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:text-[#172033]"
          >
            {previewExpanded ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                Dividir tela
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                Expandir prévia
              </>
            )}
          </button>
        )}
      </div>

      {/* Content columns */}
      <div
        className={`grid gap-5 ${
          showPreview && !previewExpanded ? 'lg:grid-cols-12' : 'grid-cols-1'
        }`}
      >
        <div
          className={`${mobileTab === 'editor' ? 'block' : 'hidden'} ${
            previewExpanded ? 'lg:hidden' : 'lg:block'
          } ${showPreview && !previewExpanded ? 'lg:col-span-7' : 'lg:col-span-12'}`}
        >
          {editor}
        </div>

        <div
          className={`${mobileTab === 'preview' ? 'block' : 'hidden'} ${
            showPreview ? 'lg:block' : 'lg:hidden'
          } ${previewExpanded ? 'lg:col-span-12' : 'lg:col-span-5'}`}
        >
          <div className="lg:sticky lg:top-20">{preview}</div>
        </div>
      </div>
    </div>
  );
};
