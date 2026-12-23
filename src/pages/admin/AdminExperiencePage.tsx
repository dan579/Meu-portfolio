import React, { useState, useEffect } from 'react';
import { useExperiences } from '../../content/ContentProvider.tsx';
import { isSupabaseConfigured, supabase } from '../../lib/supabase.ts';
import { ExperienceItem } from '../../content/types.ts';
import {
  Briefcase,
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
  Layers,
  Sparkles,
  Globe,
  Building,
  MapPin,
  Calendar
} from 'lucide-react';
import {
  AdminConfirmDialog,
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
  AdminPageHeader,
  AdminStatusBadge,
} from '../../admin/components';

interface ExperienceRecord {
  id: string;
  role_pt: string;
  role_en: string;
  company: string;
  location: string;
  period_pt: string;
  period_en: string;
  is_current: boolean;
  type_pt: string;
  type_en: string;
  summary_pt: string;
  summary_en: string;
  responsibilities_pt: string[];
  responsibilities_en: string[];
  technologies: string[];
  key_achievements_pt: string[];
  key_achievements_en: string[];
  sort_order: number;
  status: 'draft' | 'published' | 'archived';
}

export const AdminExperiencePage: React.FC = () => {
  const currentExperiences = useExperiences();
  const [experiences, setExperiences] = useState<ExperienceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Edit / Modal State
  const [editingItem, setEditingItem] = useState<ExperienceRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLangTab, setModalLangTab] = useState<'pt' | 'en'>('pt');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form fields inside modal
  const [formRolePt, setFormRolePt] = useState('');
  const [formRoleEn, setFormRoleEn] = useState('');
  const [formCompany, setFormCompany] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formPeriodPt, setFormPeriodPt] = useState('');
  const [formPeriodEn, setFormPeriodEn] = useState('');
  const [formIsCurrent, setFormIsCurrent] = useState(false);
  const [formTypePt, setFormTypePt] = useState('');
  const [formTypeEn, setFormTypeEn] = useState('');
  const [formSummaryPt, setFormSummaryPt] = useState('');
  const [formSummaryEn, setFormSummaryEn] = useState('');
  const [formResponsibilitiesPt, setFormResponsibilitiesPt] = useState('');
  const [formResponsibilitiesEn, setFormResponsibilitiesEn] = useState('');
  const [formTechnologies, setFormTechnologies] = useState('');
  const [formAchievementsPt, setFormAchievementsPt] = useState('');
  const [formAchievementsEn, setFormAchievementsEn] = useState('');
  const [formStatus, setFormStatus] = useState<'draft' | 'published'>('published');

  // Load experiences from Supabase or map from existing context
  const loadExperiences = async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('experiences')
          .select('*')
          .order('sort_order', { ascending: true });

        if (error) throw error;

        if (data && data.length > 0) {
          setExperiences(data as ExperienceRecord[]);
          setLoading(false);
          return;
        }
      }

      // Fallback mapping from context
      const mapped: ExperienceRecord[] = currentExperiences.map((exp, idx) => ({
        id: exp.id,
        role_pt: exp.role,
        role_en: exp.role,
        company: exp.company,
        location: exp.location,
        period_pt: exp.period,
        period_en: exp.period,
        is_current: exp.current,
        type_pt: exp.type,
        type_en: exp.type,
        summary_pt: exp.summary,
        summary_en: exp.summary,
        responsibilities_pt: exp.responsibilities,
        responsibilities_en: exp.responsibilities,
        technologies: exp.technologies,
        key_achievements_pt: exp.keyAchievements || [],
        key_achievements_en: exp.keyAchievements || [],
        sort_order: idx + 1,
        status: 'published',
      }));
      setExperiences(mapped);
    } catch (err: any) {
      console.error('Error loading experiences:', err);
      setErrorMessage(err.message || 'Erro ao carregar lista de experiências');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExperiences();
  }, []);

  // Open modal for new item
  const handleAddNew = () => {
    setEditingItem(null);
    setFormRolePt('');
    setFormRoleEn('');
    setFormCompany('');
    setFormLocation('Belo Horizonte, MG');
    setFormPeriodPt('');
    setFormPeriodEn('');
    setFormIsCurrent(false);
    setFormTypePt('Presencial • Corporativo');
    setFormTypeEn('On-site • Enterprise');
    setFormSummaryPt('');
    setFormSummaryEn('');
    setFormResponsibilitiesPt('');
    setFormResponsibilitiesEn('');
    setFormTechnologies('');
    setFormAchievementsPt('');
    setFormAchievementsEn('');
    setFormStatus('published');
    setModalLangTab('pt');
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleEdit = (item: ExperienceRecord) => {
    setEditingItem(item);
    setFormRolePt(item.role_pt);
    setFormRoleEn(item.role_en || item.role_pt);
    setFormCompany(item.company);
    setFormLocation(item.location);
    setFormPeriodPt(item.period_pt);
    setFormPeriodEn(item.period_en || item.period_pt);
    setFormIsCurrent(item.is_current);
    setFormTypePt(item.type_pt);
    setFormTypeEn(item.type_en || item.type_pt);
    setFormSummaryPt(item.summary_pt);
    setFormSummaryEn(item.summary_en || item.summary_pt);
    setFormResponsibilitiesPt((item.responsibilities_pt || []).join('\n'));
    setFormResponsibilitiesEn((item.responsibilities_en || item.responsibilities_pt || []).join('\n'));
    setFormTechnologies((item.technologies || []).join(', '));
    setFormAchievementsPt((item.key_achievements_pt || []).join('\n'));
    setFormAchievementsEn((item.key_achievements_en || item.key_achievements_pt || []).join('\n'));
    setFormStatus(item.status === 'draft' ? 'draft' : 'published');
    setModalLangTab('pt');
    setIsModalOpen(true);
  };

  // Quick toggle status (Draft <-> Published)
  const handleToggleStatus = async (item: ExperienceRecord) => {
    const newStatus = item.status === 'published' ? 'draft' : 'published';
    const updatedList = experiences.map((exp) =>
      exp.id === item.id ? { ...exp, status: newStatus as any } : exp
    );
    setExperiences(updatedList);

    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase
          .from('experiences')
          .update({ status: newStatus, updated_at: new Date().toISOString() })
          .eq('id', item.id);

        if (error) throw error;
      }

      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage(
        `Status de "${item.role_pt}" alterado para ${newStatus === 'published' ? 'PUBLICADO' : 'RASCUNHO'}.`
      );
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error toggling status:', err);
      setErrorMessage(err.message || 'Falha ao atualizar status no banco');
    }
  };

  // Reorder sort_order
  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === experiences.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const reordered = [...experiences];
    const temp = reordered[index];
    reordered[index] = reordered[targetIndex];
    reordered[targetIndex] = temp;

    // Recalculate sort_order integers
    const updatedWithOrder = reordered.map((item, idx) => ({
      ...item,
      sort_order: idx + 1,
    }));
    setExperiences(updatedWithOrder);

    try {
      if (isSupabaseConfigured) {
        for (const item of updatedWithOrder) {
          await supabase
            .from('experiences')
            .update({ sort_order: item.sort_order, updated_at: new Date().toISOString() })
            .eq('id', item.id);
        }
      }

      window.dispatchEvent(new CustomEvent('cv_content_updated'));
    } catch (err: any) {
      console.error('Error updating order:', err);
      setErrorMessage('Erro ao salvar nova ordem');
    }
  };

  // Delete experience
  const handleDelete = async (id: string) => {
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('experiences').delete().eq('id', id);
        if (error) throw error;
      }

      setExperiences(experiences.filter((exp) => exp.id !== id));
      setDeleteConfirmId(null);
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage('Experiência removida com sucesso.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error deleting experience:', err);
      setErrorMessage(err.message || 'Erro ao remover experiência');
    }
  };

  // Save Modal (Create / Update)
  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const responsibilitiesPtArray = formResponsibilitiesPt.split('\n').map((s) => s.trim()).filter(Boolean);
    const responsibilitiesEnArray = formResponsibilitiesEn.split('\n').map((s) => s.trim()).filter(Boolean);
    const achievementsPtArray = formAchievementsPt.split('\n').map((s) => s.trim()).filter(Boolean);
    const achievementsEnArray = formAchievementsEn.split('\n').map((s) => s.trim()).filter(Boolean);
    const techArray = formTechnologies.split(',').map((s) => s.trim()).filter(Boolean);

    const recordId = editingItem ? editingItem.id : `exp-${Date.now()}`;
    const sortOrder = editingItem ? editingItem.sort_order : experiences.length + 1;

    const payload: ExperienceRecord = {
      id: recordId,
      role_pt: formRolePt,
      role_en: formRoleEn || formRolePt,
      company: formCompany,
      location: formLocation,
      period_pt: formPeriodPt,
      period_en: formPeriodEn || formPeriodPt,
      is_current: formIsCurrent,
      type_pt: formTypePt,
      type_en: formTypeEn || formTypePt,
      summary_pt: formSummaryPt,
      summary_en: formSummaryEn || formSummaryPt,
      responsibilities_pt: responsibilitiesPtArray,
      responsibilities_en: responsibilitiesEnArray.length > 0 ? responsibilitiesEnArray : responsibilitiesPtArray,
      technologies: techArray,
      key_achievements_pt: achievementsPtArray,
      key_achievements_en: achievementsEnArray.length > 0 ? achievementsEnArray : achievementsPtArray,
      sort_order: sortOrder,
      status: formStatus,
    };

    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('experiences').upsert(
          {
            id: payload.id,
            role_pt: payload.role_pt,
            role_en: payload.role_en,
            company: payload.company,
            location: payload.location,
            period_pt: payload.period_pt,
            period_en: payload.period_en,
            is_current: payload.is_current,
            type_pt: payload.type_pt,
            type_en: payload.type_en,
            summary_pt: payload.summary_pt,
            summary_en: payload.summary_en,
            responsibilities_pt: payload.responsibilities_pt,
            responsibilities_en: payload.responsibilities_en,
            technologies: payload.technologies,
            key_achievements_pt: payload.key_achievements_pt,
            key_achievements_en: payload.key_achievements_en,
            sort_order: payload.sort_order,
            status: payload.status,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

        if (error) throw error;
      }

      if (editingItem) {
        setExperiences(experiences.map((exp) => (exp.id === recordId ? payload : exp)));
      } else {
        setExperiences([...experiences, payload]);
      }

      setIsModalOpen(false);
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage(`Experiência "${payload.role_pt}" gravada com sucesso!`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error saving experience:', err);
      setErrorMessage(err.message || 'Falha ao salvar experiência no banco');
    }
  };

  return (
    <div className="space-y-6" id="admin-experiences-container">
      <AdminPageHeader
        eyebrow="Meu Currículo"
        title="Experiência profissional"
        description="Adicione, edite, reordene e controle a publicação das suas experiências em português e inglês."
        icon={<Briefcase className="w-5 h-5" />}
        actions={
          <button
            onClick={handleAddNew}
            id="admin-add-experience-btn"
            className="inline-flex w-full sm:w-auto min-h-[44px] sm:min-h-0 items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nova experiência</span>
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

      {/* Experiences List */}
      <div className="space-y-3.5">
        {loading && experiences.length === 0 && (
          <AdminLoadingState compact label="Carregando experiências..." />
        )}

        {experiences.length === 0 && !loading && (
          <AdminEmptyState
            icon={<Briefcase className="w-5 h-5" />}
            title="Nenhuma experiência cadastrada"
            description="Adicione seu histórico profissional para exibir na linha do tempo pública e no currículo em PDF."
            action={
              <button
                onClick={handleAddNew}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Criar primeira experiência</span>
              </button>
            }
          />
        )}

        {experiences.map((exp, index) => {
          const isPublished = exp.status === 'published';
          return (
            <div
              key={exp.id}
              className={`bg-white border rounded-2xl p-4 sm:p-5 transition-all space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${
                isPublished
                  ? 'border-slate-200/90 hover:border-slate-300'
                  : 'border-amber-200 bg-amber-50/30'
              }`}
            >
              {/* Row Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB] shrink-0">
                    <Building className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display text-sm font-bold text-[#172033] tracking-tight">
                        {exp.role_pt}
                      </h3>
                      {exp.is_current && (
                        <AdminStatusBadge variant="info" label="Atual" />
                      )}
                      <AdminStatusBadge
                        variant={isPublished ? 'published' : 'draft'}
                        label={isPublished ? 'Publicado' : 'Rascunho'}
                        dot
                      />
                    </div>

                    <div className="flex items-center gap-2.5 text-xs text-slate-500 mt-1 flex-wrap">
                      <span className="text-slate-700 font-semibold">{exp.company}</span>
                      <span>·</span>
                      <span>{exp.location}</span>
                      <span>·</span>
                      <span className="font-mono text-[11px] text-slate-500">{exp.period_pt}</span>
                    </div>
                  </div>
                </div>

                {/* Actions Toolbar */}
                <div className="flex flex-wrap items-center justify-end gap-1.5 w-full sm:w-auto sm:self-center shrink-0">
                  <button
                    onClick={() => handleToggleStatus(exp)}
                    id={`toggle-status-${exp.id}`}
                    className={`inline-flex min-h-[38px] sm:min-h-0 items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      isPublished
                        ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                    }`}
                    title={isPublished ? 'Mudar para rascunho' : 'Publicar no site'}
                  >
                    {isPublished ? (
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
                    onClick={() => handleMoveOrder(index, 'up')}
                    disabled={index === 0}
                    className="p-2.5 sm:p-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-[#172033] disabled:opacity-30 cursor-pointer"
                    title="Mover para cima"
                  >
                    <MoveUp className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleMoveOrder(index, 'down')}
                    disabled={index === experiences.length - 1}
                    className="p-2.5 sm:p-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-[#172033] disabled:opacity-30 cursor-pointer"
                    title="Mover para baixo"
                  >
                    <MoveDown className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleEdit(exp)}
                    id={`edit-exp-${exp.id}`}
                    className="p-2.5 sm:p-2 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#2563EB] cursor-pointer"
                    title="Editar experiência"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setDeleteConfirmId(exp.id)}
                    className="p-2.5 sm:p-2 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 cursor-pointer"
                    title="Excluir experiência"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Technologies summary */}
              {exp.technologies && exp.technologies.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-100">
                  {exp.technologies.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Delete Confirmation Dialog */}
      <AdminConfirmDialog
        open={Boolean(deleteConfirmId)}
        title="Excluir experiência?"
        description="Esta ação removerá a experiência do banco de dados e do currículo público."
        confirmLabel="Confirmar exclusão"
        onConfirm={() => {
          if (deleteConfirmId) handleDelete(deleteConfirmId);
        }}
        onCancel={() => setDeleteConfirmId(null)}
      />

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl max-h-[90dvh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 bg-slate-50 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 shrink-0 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
                  <Briefcase className="w-4 h-4" />
                </div>
                <h2 className="min-w-0 break-words font-display text-base font-bold leading-snug text-[#172033]">
                  {editingItem ? 'Editar experiência' : 'Nova experiência profissional'}
                </h2>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
                {/* Modal Language Switcher */}
                <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setModalLangTab('pt')}
                    className={`min-h-[34px] sm:min-h-0 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      modalLangTab === 'pt' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
                    }`}
                  >
                    PT
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalLangTab('en')}
                    className={`min-h-[34px] sm:min-h-0 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      modalLangTab === 'en' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
                    }`}
                  >
                    EN
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Fechar modal"
                  className="inline-flex min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 items-center justify-center p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-[#172033] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveModal} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 min-h-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                    Cargo / Função ({modalLangTab.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    value={modalLangTab === 'pt' ? formRolePt : formRoleEn}
                    onChange={(e) =>
                      modalLangTab === 'pt' ? setFormRolePt(e.target.value) : setFormRoleEn(e.target.value)
                    }
                    placeholder="Ex: Técnico de Suporte de TI (N1)"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                    Empresa / Instituição
                  </label>
                  <input
                    type="text"
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    placeholder="Ex: UNIFENAS"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                    Localização
                  </label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="Belo Horizonte, MG"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                    Período ({modalLangTab.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    value={modalLangTab === 'pt' ? formPeriodPt : formPeriodEn}
                    onChange={(e) =>
                      modalLangTab === 'pt' ? setFormPeriodPt(e.target.value) : setFormPeriodEn(e.target.value)
                    }
                    placeholder="Ex: 2023 — Presente"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                    Tipo de atuação ({modalLangTab.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    value={modalLangTab === 'pt' ? formTypePt : formTypeEn}
                    onChange={(e) =>
                      modalLangTab === 'pt' ? setFormTypePt(e.target.value) : setFormTypeEn(e.target.value)
                    }
                    placeholder="Ex: Presencial · Universitária"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Status and Current flags */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <label className="flex items-center gap-2 text-xs font-medium text-[#172033] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formIsCurrent}
                    onChange={(e) => setFormIsCurrent(e.target.checked)}
                    className="rounded accent-[#2563EB]"
                  />
                  <span>Posição atual (em atividade)</span>
                </label>

                <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 sm:ml-auto w-full sm:w-auto">
                  <span className="text-xs font-medium text-slate-600">Status:</span>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full sm:w-auto bg-white border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:outline-none focus:border-[#2563EB]"
                  >
                    <option value="published">Publicado (visível no site)</option>
                    <option value="draft">Rascunho (oculto)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Resumo geral da atuação ({modalLangTab.toUpperCase()})
                </label>
                <textarea
                  rows={2}
                  value={modalLangTab === 'pt' ? formSummaryPt : formSummaryEn}
                  onChange={(e) =>
                    modalLangTab === 'pt' ? setFormSummaryPt(e.target.value) : setFormSummaryEn(e.target.value)
                  }
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none leading-relaxed"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Responsabilidades e rotinas (uma por linha · {modalLangTab.toUpperCase()})
                </label>
                <textarea
                  rows={4}
                  value={modalLangTab === 'pt' ? formResponsibilitiesPt : formResponsibilitiesEn}
                  onChange={(e) =>
                    modalLangTab === 'pt'
                      ? setFormResponsibilitiesPt(e.target.value)
                      : setFormResponsibilitiesEn(e.target.value)
                  }
                  placeholder="Atendimento N1/N2 via GLPI...&#10;Gerenciamento de identidades no Active Directory..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none leading-relaxed"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Tecnologias e ferramentas (separadas por vírgula)
                </label>
                <input
                  type="text"
                  value={formTechnologies}
                  onChange={(e) => setFormTechnologies(e.target.value)}
                  placeholder="Active Directory, Windows Server, Proxmox VE, GLPI, Zabbix, pfSense, MikroTik"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Conquistas e resultados-chave (opcional · uma por linha · {modalLangTab.toUpperCase()})
                </label>
                <textarea
                  rows={2}
                  value={modalLangTab === 'pt' ? formAchievementsPt : formAchievementsEn}
                  onChange={(e) =>
                    modalLangTab === 'pt'
                      ? setFormAchievementsPt(e.target.value)
                      : setFormAchievementsEn(e.target.value)
                  }
                  placeholder="Redução do tempo médio de resolução de chamados em 30%..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none leading-relaxed"
                />
              </div>

              {/* Modal Footer */}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-2.5 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  id="save-experience-modal-btn"
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar experiência</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
