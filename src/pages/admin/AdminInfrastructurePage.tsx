import React, { useState, useEffect } from 'react';
import { useInfrastructure } from '../../content/ContentProvider.tsx';
import { ptData } from '../../content/data/pt.ts';
import { enData } from '../../content/data/en.ts';
import { isSupabaseConfigured, supabase } from '../../lib/supabase.ts';
import {
  Server,
  Network,
  Activity,
  ShieldCheck,
  Cpu,
  Layers,
  Database,
  HardDrive,
  Terminal,
  Cloud,
  Lock,
  Wifi,
  Radio,
  Boxes,
  Settings,
  HelpCircle,
  Plus,
  Edit2,
  Trash2,
  MoveUp,
  MoveDown,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  Save,
  X,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Tag
} from 'lucide-react';
import {
  AdminConfirmDialog,
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
  AdminPageHeader,
  AdminStatusBadge,
} from '../../admin/components';

interface InfraTechRecord {
  id: string;
  area_id: string;
  technology: string;
  purpose_pt: string;
  purpose_en: string;
  applied_context_pt: string;
  applied_context_en: string;
  tags: string[];
  sort_order: number;
  status: 'draft' | 'published' | 'archived';
}

interface InfraAreaRecord {
  id: string;
  area_name_pt: string;
  area_name_en: string;
  icon_name: string;
  description_pt: string;
  description_en: string;
  sort_order: number;
  status: 'draft' | 'published' | 'archived';
}

const AVAILABLE_ICONS = [
  { name: 'Server', label: 'Servidor', icon: Server },
  { name: 'Network', label: 'Redes', icon: Network },
  { name: 'Activity', label: 'Monitoramento', icon: Activity },
  { name: 'ShieldCheck', label: 'Segurança', icon: ShieldCheck },
  { name: 'Cpu', label: 'Processamento', icon: Cpu },
  { name: 'Layers', label: 'Camadas', icon: Layers },
  { name: 'Database', label: 'Banco de Dados', icon: Database },
  { name: 'HardDrive', label: 'Storage', icon: HardDrive },
  { name: 'Terminal', label: 'Terminal / CLI', icon: Terminal },
  { name: 'Cloud', label: 'Cloud / Nuvem', icon: Cloud },
  { name: 'Lock', label: 'Acesso / Auth', icon: Lock },
  { name: 'Wifi', label: 'Sem Fio / Wi-Fi', icon: Wifi },
  { name: 'Radio', label: 'RF / Rádio', icon: Radio },
  { name: 'Boxes', label: 'Containers', icon: Boxes },
  { name: 'Settings', label: 'Operações', icon: Settings },
];

export const AdminInfrastructurePage: React.FC = () => {
  const [areas, setAreas] = useState<InfraAreaRecord[]>([]);
  const [techItems, setTechItems] = useState<InfraTechRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedAreaIds, setExpandedAreaIds] = useState<Record<string, boolean>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Area Modal State
  const [isAreaModalOpen, setIsAreaModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<InfraAreaRecord | null>(null);
  const [areaModalLang, setAreaModalLang] = useState<'pt' | 'en'>('pt');
  const [areaNamePt, setAreaNamePt] = useState('');
  const [areaNameEn, setAreaNameEn] = useState('');
  const [areaIconName, setAreaIconName] = useState('Server');
  const [areaDescPt, setAreaDescPt] = useState('');
  const [areaDescEn, setAreaDescEn] = useState('');
  const [areaStatus, setAreaStatus] = useState<'draft' | 'published'>('published');

  // Tech Item Modal State
  const [isTechModalOpen, setIsTechModalOpen] = useState(false);
  const [editingTech, setEditingTech] = useState<InfraTechRecord | null>(null);
  const [techTargetAreaId, setTechTargetAreaId] = useState<string>('');
  const [techModalLang, setTechModalLang] = useState<'pt' | 'en'>('pt');
  const [techName, setTechName] = useState('');
  const [techPurposePt, setTechPurposePt] = useState('');
  const [techPurposeEn, setTechPurposeEn] = useState('');
  const [techAppliedContextPt, setTechAppliedContextPt] = useState('');
  const [techAppliedContextEn, setTechAppliedContextEn] = useState('');
  const [techTags, setTechTags] = useState('');
  const [techStatus, setTechStatus] = useState<'draft' | 'published'>('published');

  // Delete Confirm State
  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: 'area' | 'tech';
    id: string;
    name: string;
  } | null>(null);

  // Helper to render icon by name
  const renderIcon = (iconName: string, className = 'w-4 h-4') => {
    const found = AVAILABLE_ICONS.find((i) => i.name === iconName);
    const IconComp = found ? found.icon : Server;
    return <IconComp className={className} />;
  };

  // Load infrastructure areas and tech items
  const loadInfrastructure = async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        const [areasRes, itemsRes] = await Promise.all([
          supabase
            .from('infrastructure_areas')
            .select('*')
            .order('sort_order', { ascending: true }),
          supabase
            .from('infrastructure_tech_items')
            .select('*')
            .order('sort_order', { ascending: true }),
        ]);

        if (areasRes.error) throw areasRes.error;
        if (itemsRes.error) throw itemsRes.error;

        if (areasRes.data && areasRes.data.length > 0) {
          setAreas(areasRes.data as InfraAreaRecord[]);
          setTechItems((itemsRes.data as InfraTechRecord[]) || []);
          // Expand all by default
          const initialExpanded: Record<string, boolean> = {};
          areasRes.data.forEach((a: any) => {
            initialExpanded[a.id] = true;
          });
          setExpandedAreaIds(initialExpanded);
          setLoading(false);
          return;
        }
      }

      // Fallback from static seed datasets (PT & EN)
      const mappedAreas: InfraAreaRecord[] = ptData.infrastructureAreas.map((area, aIdx) => {
        const enMatch = enData.infrastructureAreas.find((ea) => ea.id === area.id);
        return {
          id: area.id,
          area_name_pt: area.areaName,
          area_name_en: enMatch ? enMatch.areaName : area.areaName,
          icon_name: area.iconName,
          description_pt: area.description,
          description_en: enMatch ? enMatch.description : area.description,
          sort_order: aIdx + 1,
          status: 'published',
        };
      });

      const mappedItems: InfraTechRecord[] = [];
      ptData.infrastructureAreas.forEach((area) => {
        const enMatchArea = enData.infrastructureAreas.find((ea) => ea.id === area.id);
        area.items.forEach((item, iIdx) => {
          const enMatchItem = enMatchArea?.items.find((ei) => ei.id === item.id);
          mappedItems.push({
            id: item.id,
            area_id: area.id,
            technology: item.technology,
            purpose_pt: item.purpose,
            purpose_en: enMatchItem ? enMatchItem.purpose : item.purpose,
            applied_context_pt: item.appliedContext,
            applied_context_en: enMatchItem ? enMatchItem.appliedContext : item.appliedContext,
            tags: item.tags,
            sort_order: iIdx + 1,
            status: 'published',
          });
        });
      });

      setAreas(mappedAreas);
      setTechItems(mappedItems);

      const initialExpanded: Record<string, boolean> = {};
      mappedAreas.forEach((a) => {
        initialExpanded[a.id] = true;
      });
      setExpandedAreaIds(initialExpanded);
    } catch (err: any) {
      console.error('Error loading infrastructure data:', err);
      setErrorMessage(err.message || 'Erro ao carregar dados de infraestrutura');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInfrastructure();
  }, []);

  const toggleAreaExpand = (areaId: string) => {
    setExpandedAreaIds((prev) => ({
      ...prev,
      [areaId]: !prev[areaId],
    }));
  };

  // -------------------------------------------------------------
  // AREA CRUD & HANDLERS
  // -------------------------------------------------------------
  const handleOpenNewAreaModal = () => {
    setEditingArea(null);
    setAreaNamePt('');
    setAreaNameEn('');
    setAreaIconName('Server');
    setAreaDescPt('');
    setAreaDescEn('');
    setAreaStatus('published');
    setAreaModalLang('pt');
    setIsAreaModalOpen(true);
  };

  const handleEditArea = (area: InfraAreaRecord) => {
    setEditingArea(area);
    setAreaNamePt(area.area_name_pt);
    setAreaNameEn(area.area_name_en || area.area_name_pt);
    setAreaIconName(area.icon_name || 'Server');
    setAreaDescPt(area.description_pt);
    setAreaDescEn(area.description_en || area.description_pt);
    setAreaStatus(area.status === 'draft' ? 'draft' : 'published');
    setAreaModalLang('pt');
    setIsAreaModalOpen(true);
  };

  const handleToggleAreaStatus = async (area: InfraAreaRecord) => {
    const newStatus = area.status === 'published' ? 'draft' : 'published';
    const updatedAreas = areas.map((a) =>
      a.id === area.id ? { ...a, status: newStatus as any } : a
    );
    setAreas(updatedAreas);

    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase
          .from('infrastructure_areas')
          .update({ status: newStatus, updated_at: new Date().toISOString() })
          .eq('id', area.id);

        if (error) throw error;
      }

      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage(
        `Área "${area.area_name_pt}" alterada para ${newStatus === 'published' ? 'PUBLICADO' : 'RASCUNHO (Oculto)'}.`
      );
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error toggling area status:', err);
      setErrorMessage(err.message || 'Falha ao atualizar status da área');
    }
  };

  const handleMoveAreaOrder = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === areas.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const reordered = [...areas];
    const temp = reordered[index];
    reordered[index] = reordered[targetIndex];
    reordered[targetIndex] = temp;

    const updatedWithOrder = reordered.map((item, idx) => ({
      ...item,
      sort_order: idx + 1,
    }));
    setAreas(updatedWithOrder);

    try {
      if (isSupabaseConfigured) {
        for (const item of updatedWithOrder) {
          await supabase
            .from('infrastructure_areas')
            .update({ sort_order: item.sort_order, updated_at: new Date().toISOString() })
            .eq('id', item.id);
        }
      }
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
    } catch (err: any) {
      console.error('Error updating area order:', err);
      setErrorMessage('Erro ao salvar nova ordem das áreas');
    }
  };

  const handleSaveAreaModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const recordId = editingArea
      ? editingArea.id
      : `infra-${areaNamePt.toLowerCase().replace(/[^a-z0-9]/g, '-') || Date.now()}`;
    const sortOrder = editingArea ? editingArea.sort_order : areas.length + 1;

    const payload: InfraAreaRecord = {
      id: recordId,
      area_name_pt: areaNamePt,
      area_name_en: areaNameEn || areaNamePt,
      icon_name: areaIconName,
      description_pt: areaDescPt,
      description_en: areaDescEn || areaDescPt,
      sort_order: sortOrder,
      status: areaStatus,
    };

    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('infrastructure_areas').upsert(
          {
            id: payload.id,
            area_name_pt: payload.area_name_pt,
            area_name_en: payload.area_name_en,
            icon_name: payload.icon_name,
            description_pt: payload.description_pt,
            description_en: payload.description_en,
            sort_order: payload.sort_order,
            status: payload.status,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

        if (error) throw error;
      }

      if (editingArea) {
        setAreas(areas.map((a) => (a.id === recordId ? payload : a)));
      } else {
        setAreas([...areas, payload]);
        setExpandedAreaIds((prev) => ({ ...prev, [recordId]: true }));
      }

      setIsAreaModalOpen(false);
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage(`Área "${payload.area_name_pt}" salva com sucesso!`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error saving area:', err);
      setErrorMessage(err.message || 'Falha ao salvar área no banco');
    }
  };

  const handleDeleteArea = async (id: string) => {
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('infrastructure_areas').delete().eq('id', id);
        if (error) throw error;
      }

      setAreas(areas.filter((a) => a.id !== id));
      setTechItems(techItems.filter((t) => t.area_id !== id));
      setDeleteConfirm(null);
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage('Área de infraestrutura e itens vinculados foram removidos.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error deleting area:', err);
      setErrorMessage(err.message || 'Erro ao remover área');
    }
  };

  // -------------------------------------------------------------
  // TECH ITEM CRUD & HANDLERS
  // -------------------------------------------------------------
  const handleOpenNewTechModal = (areaId: string) => {
    setEditingTech(null);
    setTechTargetAreaId(areaId);
    setTechName('');
    setTechPurposePt('');
    setTechPurposeEn('');
    setTechAppliedContextPt('');
    setTechAppliedContextEn('');
    setTechTags('');
    setTechStatus('published');
    setTechModalLang('pt');
    setIsTechModalOpen(true);
  };

  const handleEditTech = (item: InfraTechRecord) => {
    setEditingTech(item);
    setTechTargetAreaId(item.area_id);
    setTechName(item.technology);
    setTechPurposePt(item.purpose_pt);
    setTechPurposeEn(item.purpose_en || item.purpose_pt);
    setTechAppliedContextPt(item.applied_context_pt);
    setTechAppliedContextEn(item.applied_context_en || item.applied_context_pt);
    setTechTags((item.tags || []).join(', '));
    setTechStatus(item.status === 'draft' ? 'draft' : 'published');
    setTechModalLang('pt');
    setIsTechModalOpen(true);
  };

  const handleToggleTechStatus = async (item: InfraTechRecord) => {
    const newStatus = item.status === 'published' ? 'draft' : 'published';
    const updated = techItems.map((t) =>
      t.id === item.id ? { ...t, status: newStatus as any } : t
    );
    setTechItems(updated);

    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase
          .from('infrastructure_tech_items')
          .update({ status: newStatus, updated_at: new Date().toISOString() })
          .eq('id', item.id);

        if (error) throw error;
      }

      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage(
        `Tecnologia "${item.technology}" alterada para ${newStatus === 'published' ? 'PUBLICADA' : 'RASCUNHO'}.`
      );
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error toggling tech status:', err);
      setErrorMessage(err.message || 'Falha ao atualizar status da tecnologia');
    }
  };

  const handleMoveTechOrder = async (areaId: string, itemIndex: number, direction: 'up' | 'down') => {
    const areaItems = techItems.filter((t) => t.area_id === areaId);
    if (direction === 'up' && itemIndex === 0) return;
    if (direction === 'down' && itemIndex === areaItems.length - 1) return;

    const targetIndex = direction === 'up' ? itemIndex - 1 : itemIndex + 1;
    const reorderedAreaItems = [...areaItems];
    const temp = reorderedAreaItems[itemIndex];
    reorderedAreaItems[itemIndex] = reorderedAreaItems[targetIndex];
    reorderedAreaItems[targetIndex] = temp;

    const updatedAreaItems = reorderedAreaItems.map((item, idx) => ({
      ...item,
      sort_order: idx + 1,
    }));

    const otherItems = techItems.filter((t) => t.area_id !== areaId);
    setTechItems([...otherItems, ...updatedAreaItems]);

    try {
      if (isSupabaseConfigured) {
        for (const item of updatedAreaItems) {
          await supabase
            .from('infrastructure_tech_items')
            .update({ sort_order: item.sort_order, updated_at: new Date().toISOString() })
            .eq('id', item.id);
        }
      }
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
    } catch (err: any) {
      console.error('Error updating tech order:', err);
      setErrorMessage('Erro ao salvar nova ordem das tecnologias');
    }
  };

  const handleSaveTechModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const tagsArray = techTags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const areaItems = techItems.filter((t) => t.area_id === techTargetAreaId);
    const recordId = editingTech
      ? editingTech.id
      : `item-${techName.toLowerCase().replace(/[^a-z0-9]/g, '-') || Date.now()}`;
    const sortOrder = editingTech ? editingTech.sort_order : areaItems.length + 1;

    const payload: InfraTechRecord = {
      id: recordId,
      area_id: techTargetAreaId,
      technology: techName,
      purpose_pt: techPurposePt,
      purpose_en: techPurposeEn || techPurposePt,
      applied_context_pt: techAppliedContextPt,
      applied_context_en: techAppliedContextEn || techAppliedContextPt,
      tags: tagsArray,
      sort_order: sortOrder,
      status: techStatus,
    };

    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('infrastructure_tech_items').upsert(
          {
            id: payload.id,
            area_id: payload.area_id,
            technology: payload.technology,
            purpose_pt: payload.purpose_pt,
            purpose_en: payload.purpose_en,
            applied_context_pt: payload.applied_context_pt,
            applied_context_en: payload.applied_context_en,
            tags: payload.tags,
            sort_order: payload.sort_order,
            status: payload.status,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

        if (error) throw error;
      }

      if (editingTech) {
        setTechItems(techItems.map((t) => (t.id === recordId ? payload : t)));
      } else {
        setTechItems([...techItems, payload]);
      }

      setIsTechModalOpen(false);
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage(`Tecnologia "${payload.technology}" salva com sucesso!`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error saving tech item:', err);
      setErrorMessage(err.message || 'Falha ao salvar tecnologia no banco');
    }
  };

  const handleDeleteTech = async (id: string) => {
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('infrastructure_tech_items').delete().eq('id', id);
        if (error) throw error;
      }

      setTechItems(techItems.filter((t) => t.id !== id));
      setDeleteConfirm(null);
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage('Tecnologia removida com sucesso.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error deleting tech item:', err);
      setErrorMessage(err.message || 'Erro ao remover tecnologia');
    }
  };

  return (
    <div className="space-y-6" id="admin-infra-container">
      <AdminPageHeader
        eyebrow="Meu Currículo"
        title="Infraestrutura e tecnologias"
        description="Organize em dois níveis: áreas operacionais e tecnologias, diferenciando finalidade técnica e contexto real de aplicação."
        icon={<Server className="w-5 h-5" />}
        actions={
          <button
            onClick={handleOpenNewAreaModal}
            id="admin-add-area-btn"
            className="inline-flex w-full sm:w-auto min-h-[44px] sm:min-h-0 items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nova área</span>
          </button>
        }
      />

      {/* Notifications */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <AdminErrorState
          message={errorMessage}
          onDismiss={() => setErrorMessage(null)}
        />
      )}

      {/* Areas List */}
      <div className="space-y-5">
        {loading && areas.length === 0 && (
          <AdminLoadingState compact label="Carregando áreas de infraestrutura..." />
        )}

        {areas.length === 0 && !loading && (
          <AdminEmptyState
            icon={<Server className="w-5 h-5" />}
            title="Nenhuma área de infraestrutura cadastrada"
            description="Crie áreas operacionais para catalogar servidores, redes, monitoramento e automações."
            action={
              <button
                onClick={handleOpenNewAreaModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Criar primeira área</span>
              </button>
            }
          />
        )}

        {areas.map((area, areaIdx) => {
          const isAreaPublished = area.status === 'published';
          const areaItems = techItems
            .filter((t) => t.area_id === area.id)
            .sort((a, b) => a.sort_order - b.sort_order);
          const isExpanded = !!expandedAreaIds[area.id];

          return (
            <div
              key={area.id}
              className={`bg-white border rounded-2xl overflow-hidden transition-all shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${
                isAreaPublished
                  ? 'border-slate-200/90'
                  : 'border-amber-200'
              }`}
            >
              {/* Area Header Row */}
              <div className={`p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b ${
                isAreaPublished ? 'border-slate-100 bg-slate-50/60' : 'border-amber-200/80 bg-amber-50/40'
              }`}>
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <button
                    onClick={() => toggleAreaExpand(area.id)}
                    className="p-2 sm:p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 cursor-pointer mt-0.5 sm:mt-0 shrink-0"
                    title={isExpanded ? 'Colapsar área' : 'Expandir área'}
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-[#2563EB]" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    )}
                  </button>

                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB] shrink-0">
                    {renderIcon(area.icon_name, 'w-5 h-5')}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display text-sm sm:text-base font-bold text-[#172033] tracking-tight break-words">
                        {area.area_name_pt}
                      </h3>
                      <span className="text-xs text-slate-500 font-normal break-words">
                        ({area.area_name_en})
                      </span>
                      <AdminStatusBadge
                        variant={isAreaPublished ? 'published' : 'draft'}
                        label={isAreaPublished ? 'Publicada' : 'Rascunho'}
                        dot
                      />
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2 sm:line-clamp-1">
                      {area.description_pt}
                    </p>
                  </div>
                </div>

                {/* Area Actions Toolbar */}
                <div className="flex flex-wrap items-center justify-end gap-1.5 w-full md:w-auto self-start md:self-center shrink-0">
                  <button
                    onClick={() => handleToggleAreaStatus(area)}
                    id={`toggle-area-status-${area.id}`}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      isAreaPublished
                        ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                    }`}
                    title={isAreaPublished ? 'Mudar área para rascunho' : 'Publicar área no site'}
                  >
                    {isAreaPublished ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-amber-600" />
                        <span>Rascunho</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Publicar</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleOpenNewTechModal(area.id)}
                    id={`add-tech-to-area-${area.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                    title="Adicionar tecnologia nesta área"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nova tecnologia</span>
                  </button>

                  <button
                    onClick={() => handleMoveAreaOrder(areaIdx, 'up')}
                    disabled={areaIdx === 0}
                    className="p-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                    title="Mover área para cima"
                  >
                    <MoveUp className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleMoveAreaOrder(areaIdx, 'down')}
                    disabled={areaIdx === areas.length - 1}
                    className="p-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                    title="Mover área para baixo"
                  >
                    <MoveDown className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleEditArea(area)}
                    id={`edit-area-${area.id}`}
                    className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#2563EB] cursor-pointer"
                    title="Editar área"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() =>
                      setDeleteConfirm({
                        type: 'area',
                        id: area.id,
                        name: area.area_name_pt,
                      })
                    }
                    className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 cursor-pointer"
                    title="Excluir área"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Technologies List (Accordion Content) */}
              {isExpanded && (
                <div className="p-3.5 sm:p-5 space-y-3.5 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      Tecnologias catalogadas ({areaItems.length})
                    </span>
                    {areaItems.length === 0 && (
                      <span className="text-xs text-slate-400 italic">
                        Nenhuma ferramenta adicionada nesta área ainda.
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {areaItems.map((item, itemIdx) => {
                      const isTechPublished = item.status === 'published';
                      return (
                        <div
                          key={item.id}
                          className={`border rounded-xl p-3.5 sm:p-4 space-y-3 transition-colors ${
                            isTechPublished
                              ? 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                              : 'bg-amber-50/35 border-amber-200'
                          }`}
                        >
                          {/* Tech Item Header */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2 flex-wrap">
                              <span className="w-2 h-2 shrink-0 rounded-full bg-[#2563EB]" />
                              <h4 className="break-words font-display text-sm font-bold text-[#172033] tracking-tight">
                                {item.technology}
                              </h4>
                              <AdminStatusBadge
                                variant={isTechPublished ? 'published' : 'draft'}
                                label={isTechPublished ? 'Publicado' : 'Rascunho'}
                              />

                              {item.tags && item.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1 ml-0 sm:ml-1">
                                  {item.tags.map((t) => (
                                    <span
                                      key={t}
                                      className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600"
                                    >
                                      {t}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Tech Item Actions */}
                            <div className="flex flex-wrap items-center justify-end gap-1 w-full sm:w-auto sm:self-center shrink-0">
                              <button
                                onClick={() => handleToggleTechStatus(item)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                                  isTechPublished
                                    ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                                }`}
                                title={isTechPublished ? 'Ocultar tecnologia' : 'Publicar tecnologia'}
                              >
                                {isTechPublished ? (
                                  <>
                                    <EyeOff className="w-3 h-3 text-amber-600" />
                                    <span>Rascunho</span>
                                  </>
                                ) : (
                                  <>
                                    <Eye className="w-3 h-3 text-emerald-600" />
                                    <span>Publicar</span>
                                  </>
                                )}
                              </button>

                              <button
                                onClick={() => handleMoveTechOrder(area.id, itemIdx, 'up')}
                                disabled={itemIdx === 0}
                                className="p-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                                title="Mover tecnologia para cima"
                              >
                                <MoveUp className="w-3 h-3" />
                              </button>

                              <button
                                onClick={() => handleMoveTechOrder(area.id, itemIdx, 'down')}
                                disabled={itemIdx === areaItems.length - 1}
                                className="p-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                                title="Mover tecnologia para baixo"
                              >
                                <MoveDown className="w-3 h-3" />
                              </button>

                              <button
                                onClick={() => handleEditTech(item)}
                                className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#2563EB] cursor-pointer"
                                title="Editar tecnologia"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>

                              <button
                                onClick={() =>
                                  setDeleteConfirm({
                                    type: 'tech',
                                    id: item.id,
                                    name: item.technology,
                                  })
                                }
                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 cursor-pointer"
                                title="Excluir tecnologia"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          {/* Purpose Block */}
                          <div className="bg-white border border-slate-200/80 p-3 rounded-lg">
                            <div className="text-[10px] font-bold text-[#2563EB] uppercase tracking-wider mb-1 flex items-center gap-1">
                              <HelpCircle className="w-3 h-3" />
                              <span>Finalidade técnica</span>
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              {item.purpose_pt}
                            </p>
                          </div>

                          {/* Applied Context Block */}
                          <div className="pl-3 border-l-2 border-[#06B6D4] space-y-0.5">
                            <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                              <Terminal className="w-3 h-3 text-[#0891B2]" />
                              <span>Contexto real de aplicação</span>
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              {item.applied_context_pt}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* DELETE CONFIRMATION DIALOG */}
      <AdminConfirmDialog
        open={Boolean(deleteConfirm)}
        title="Confirmar exclusão"
        description={
          deleteConfirm ? (
            <div className="space-y-2">
              <p>
                {deleteConfirm.type === 'area'
                  ? 'A área e todas as tecnologias vinculadas serão removidas permanentemente.'
                  : 'A tecnologia selecionada será removida permanentemente.'}
              </p>
              <p className="text-xs text-[#172033] bg-slate-50 border border-slate-200 p-2.5 rounded-lg font-medium">
                {deleteConfirm.name}
              </p>
            </div>
          ) : null
        }
        confirmLabel="Confirmar e excluir"
        onConfirm={() => {
          if (!deleteConfirm) return;
          if (deleteConfirm.type === 'area') {
            handleDeleteArea(deleteConfirm.id);
          } else {
            handleDeleteTech(deleteConfirm.id);
          }
        }}
        onCancel={() => setDeleteConfirm(null)}
      />

      {/* AREA MODAL (CREATE / EDIT) */}
      {isAreaModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90dvh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 bg-slate-50 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 shrink-0 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
                  <Server className="w-4 h-4" />
                </div>
                <h2 className="min-w-0 break-words font-display text-base font-bold leading-snug text-[#172033]">
                  {editingArea ? 'Editar área operacional' : 'Nova área de infraestrutura'}
                </h2>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
                <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setAreaModalLang('pt')}
                    className={`min-h-[34px] sm:min-h-0 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      areaModalLang === 'pt' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
                    }`}
                  >
                    PT
                  </button>
                  <button
                    type="button"
                    onClick={() => setAreaModalLang('en')}
                    className={`min-h-[34px] sm:min-h-0 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      areaModalLang === 'en' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
                    }`}
                  >
                    EN
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAreaModalOpen(false)}
                  aria-label="Fechar modal"
                  className="inline-flex min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 items-center justify-center p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-[#172033] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveAreaModal} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 min-h-0">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Nome da área ({areaModalLang.toUpperCase()})
                </label>
                <input
                  type="text"
                  value={areaModalLang === 'pt' ? areaNamePt : areaNameEn}
                  onChange={(e) =>
                    areaModalLang === 'pt' ? setAreaNamePt(e.target.value) : setAreaNameEn(e.target.value)
                  }
                  placeholder="Ex: Servidores & Virtualização"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
                  required
                />
              </div>

              {/* Icon Picker */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Ícone visual
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-44 overflow-y-auto p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                  {AVAILABLE_ICONS.map((item) => {
                    const isSelected = areaIconName === item.name;
                    const IconComp = item.icon;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => setAreaIconName(item.name)}
                        className={`flex flex-col items-center gap-1.5 p-2 rounded-lg text-[10px] font-medium border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50 border-[#2563EB] text-[#2563EB] font-semibold'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-[#172033]'
                        }`}
                      >
                        <IconComp className="w-4 h-4" />
                        <span className="truncate w-full text-center">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Descrição da área ({areaModalLang.toUpperCase()})
                </label>
                <textarea
                  rows={2}
                  value={areaModalLang === 'pt' ? areaDescPt : areaDescEn}
                  onChange={(e) =>
                    areaModalLang === 'pt' ? setAreaDescPt(e.target.value) : setAreaDescEn(e.target.value)
                  }
                  placeholder="Ex: Administração de hipervisores, provisionamento de máquinas virtuais e containers..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none leading-relaxed"
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-xs text-[#172033] font-semibold">Status de publicação da área</span>
                <select
                  value={areaStatus}
                  onChange={(e) => setAreaStatus(e.target.value as any)}
                  className="w-full sm:w-auto bg-white border border-slate-200 rounded-lg px-3 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:outline-none focus:border-[#2563EB]"
                >
                  <option value="published">Publicado (visível no site)</option>
                  <option value="draft">Rascunho (oculto)</option>
                </select>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-2.5 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAreaModalOpen(false)}
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="save-area-modal-btn"
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar área</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TECH ITEM MODAL (CREATE / EDIT) */}
      {isTechModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl max-h-[90dvh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 bg-slate-50 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 shrink-0 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
                  <Cpu className="w-4 h-4" />
                </div>
                <h2 className="min-w-0 break-words font-display text-base font-bold leading-snug text-[#172033]">
                  {editingTech ? 'Editar tecnologia' : 'Nova tecnologia de infraestrutura'}
                </h2>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
                <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setTechModalLang('pt')}
                    className={`min-h-[34px] sm:min-h-0 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      techModalLang === 'pt' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
                    }`}
                  >
                    PT
                  </button>
                  <button
                    type="button"
                    onClick={() => setTechModalLang('en')}
                    className={`min-h-[34px] sm:min-h-0 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      techModalLang === 'en' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
                    }`}
                  >
                    EN
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsTechModalOpen(false)}
                  aria-label="Fechar modal"
                  className="inline-flex min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 items-center justify-center p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-[#172033] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveTechModal} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 min-h-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                    Nome da tecnologia / software
                  </label>
                  <input
                    type="text"
                    value={techName}
                    onChange={(e) => setTechName(e.target.value)}
                    placeholder="Ex: pfSense, Zabbix, Proxmox VE"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none font-semibold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                    Tags técnicas (separadas por vírgula)
                  </label>
                  <input
                    type="text"
                    value={techTags}
                    onChange={(e) => setTechTags(e.target.value)}
                    placeholder="Firewall, Failover Multi-WAN, NAT, OpenVPN"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
                  />
                </div>
              </div>

              <div className="bg-blue-50/50 border border-blue-200/80 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#2563EB]">
                  <HelpCircle className="w-4 h-4" />
                  <label className="text-xs font-bold">
                    Finalidade técnica ({techModalLang.toUpperCase()})
                  </label>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Explique o que a ferramenta é usada para fazer tecnicamente no ecossistema.
                </p>
                <textarea
                  rows={2}
                  value={techModalLang === 'pt' ? techPurposePt : techPurposeEn}
                  onChange={(e) =>
                    techModalLang === 'pt' ? setTechPurposePt(e.target.value) : setTechPurposeEn(e.target.value)
                  }
                  placeholder="Ex: Firewall de borda, controle de regras de entrada/saída, NAT e VPN para acesso remoto seguro."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none leading-relaxed"
                  required
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#172033]">
                  <Terminal className="w-4 h-4 text-[#0891B2]" />
                  <label className="text-xs font-bold">
                    Contexto real de aplicação ({techModalLang.toUpperCase()})
                  </label>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Descreva onde e de que forma você aplicou esta ferramenta na prática.
                </p>
                <textarea
                  rows={3}
                  value={techModalLang === 'pt' ? techAppliedContextPt : techAppliedContextEn}
                  onChange={(e) =>
                    techModalLang === 'pt'
                      ? setTechAppliedContextPt(e.target.value)
                      : setTechAppliedContextEn(e.target.value)
                  }
                  placeholder="Ex: Criação de regras de firewall por interface, limitação de banda, balanceamento de links redundantes (Multi-WAN failover) e túneis OpenVPN."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none leading-relaxed"
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-xs text-[#172033] font-semibold">Status de publicação da tecnologia</span>
                <select
                  value={techStatus}
                  onChange={(e) => setTechStatus(e.target.value as any)}
                  className="w-full sm:w-auto bg-white border border-slate-200 rounded-lg px-3 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:outline-none focus:border-[#2563EB]"
                >
                  <option value="published">Publicado (visível no site)</option>
                  <option value="draft">Rascunho (oculto)</option>
                </select>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-2.5 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsTechModalOpen(false)}
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="save-tech-modal-btn"
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar tecnologia</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
