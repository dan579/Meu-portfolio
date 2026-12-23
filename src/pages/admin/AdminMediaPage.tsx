import React from 'react';
import { MediaPicker } from '../../admin/components/MediaPicker.tsx';
import { HardDrive, Info, Image as ImageIcon, ShieldCheck } from 'lucide-react';
import {
  AdminContentCard,
  AdminPageHeader,
  AdminStatusBadge,
} from '../../admin/components';

export const AdminMediaPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Recursos"
        title="Biblioteca de mídia"
        description="Gerenciamento centralizado de capturas de tela, diagramas de arquitetura e imagens utilizadas no currículo e nos projetos."
        icon={<ImageIcon className="w-5 h-5" />}
        actions={
          <AdminStatusBadge
            variant="complete"
            label="Protegido por RLS"
            icon={<ShieldCheck className="w-3.5 h-3.5" />}
          />
        }
      />

      <AdminContentCard padding="sm" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB] shrink-0">
            <HardDrive className="w-4 h-4" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="break-words text-xs font-semibold text-[#172033]">
              Armazenamento em nuvem com leitura pública
            </p>
            <p className="break-words text-xs text-slate-500 leading-relaxed">
              Arquivos enviados ficam disponíveis no bucket <span className="font-mono text-slate-700">media</span> do Supabase e podem ser vinculados diretamente ao perfil e aos projetos.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-600 shrink-0 whitespace-nowrap">
          <Info className="w-3.5 h-3.5 shrink-0 text-[#2563EB]" />
          <span>Limite: 5 MB por arquivo</span>
        </div>
      </AdminContentCard>

      <AdminContentCard padding="md">
        <MediaPicker isModal={false} />
      </AdminContentCard>
    </div>
  );
};
