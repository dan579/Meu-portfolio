import React, { useState, useEffect } from 'react';
import { ptData } from '../../content/data/pt.ts';
import { enData } from '../../content/data/en.ts';
import { isSupabaseConfigured, supabase } from '../../lib/supabase.ts';
import {
  Sparkles,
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
  Terminal,
  Layers,
  Tag,
  BookOpen,
  Info
} from 'lucide-react';
import {
  AdminConfirmDialog,
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
  AdminPageHeader,
  AdminStatusBadge,
} from '../../admin/components';

interface SkillItemRecord {
  id: string;
  category_id: string;
  name: string;
  applied_context_pt: string;
  applied_context_en: string;
  category_key: 'infra' | 'systems' | 'devops' | 'tools' | 'methods';
  sort_order: number;
  status: 'draft' | 'published' | 'archived';
}

interface SkillCategoryRecord {
  id: string;
  title_pt: string;
  title_en: string;
  description_pt: string;
  description_en: string;
  sort_order: number;
  status: 'draft' | 'published' | 'archived';
}

const CATEGORY_TAG_OPTIONS: {
  key: 'infra' | 'systems' | 'devops' | 'tools' | 'methods';
  label: string;
  badgeClass: string;
}[] = [
  {
    key: 'infra',
    label: 'Infraestrutura & Redes (infra)',
    badgeClass: 'text-blue-700 bg-blue-50 border-blue-200',
  },
  {
    key: 'systems',
    label: 'Sistemas & Software (systems)',
    badgeClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  {
    key: 'devops',
    label: 'DevOps & Automação (devops)',
    badgeClass: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  },
  {
    key: 'tools',
    label: 'Ferramentas & Utilitários (tools)',
    badgeClass: 'text-amber-800 bg-amber-50 border-amber-200',
  },
  {
    key: 'methods',
    label: 'Processos & ITIL (methods)',
    badgeClass: 'text-cyan-800 bg-cyan-50 border-cyan-200',
  },
];

export const AdminSkillsPage: React.FC = () => {
  const [categories, setCategories] = useState<SkillCategoryRecord[]>([]);
  const [skills, setSkills] = useState<SkillItemRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedCatIds, setExpandedCatIds] = useState<Record<string, boolean>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Category Modal State
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<SkillCategoryRecord | null>(null);
  const [catModalLang, setCatModalLang] = useState<'pt' | 'en'>('pt');
  const [catTitlePt, setCatTitlePt] = useState('');
  const [catTitleEn, setCatTitleEn] = useState('');
  const [catDescPt, setCatDescPt] = useState('');
  const [catDescEn, setCatDescEn] = useState('');
  const [catStatus, setCatStatus] = useState<'draft' | 'published'>('published');

  // Skill Item Modal State
  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillItemRecord | null>(null);
  const [skillTargetCatId, setSkillTargetCatId] = useState<string>('');
  const [skillModalLang, setSkillModalLang] = useState<'pt' | 'en'>('pt');
  const [skillName, setSkillName] = useState('');
  const [skillAppliedContextPt, setSkillAppliedContextPt] = useState('');
  const [skillAppliedContextEn, setSkillAppliedContextEn] = useState('');
  const [skillCategoryKey, setSkillCategoryKey] = useState<'infra' | 'systems' | 'devops' | 'tools' | 'methods'>('infra');
  const [skillStatus, setSkillStatus] = useState<'draft' | 'published'>('published');

  // Delete Confirm State
  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: 'category' | 'skill';
    id: string;
    name: string;
  } | null>(null);

  // Load skill categories and items
  const loadSkillsData = async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        const [catsRes, itemsRes] = await Promise.all([
          supabase
            .from('skill_categories')
            .select('*')
            .order('sort_order', { ascending: true }),
          supabase
            .from('skill_items')
            .select('*')
            .order('sort_order', { ascending: true }),
        ]);

        if (catsRes.error) throw catsRes.error;
        if (itemsRes.error) throw itemsRes.error;

        if (catsRes.data && catsRes.data.length > 0) {
          setCategories(catsRes.data as SkillCategoryRecord[]);
          setSkills((itemsRes.data as SkillItemRecord[]) || []);

          const initialExpanded: Record<string, boolean> = {};
          catsRes.data.forEach((c: any) => {
            initialExpanded[c.id] = true;
          });
          setExpandedCatIds(initialExpanded);
          setLoading(false);
          return;
        }
      }

      // Fallback from static datasets
      const mappedCats: SkillCategoryRecord[] = ptData.skillCategories.map((cat, cIdx) => {
        const enMatch = enData.skillCategories.find((ec) => ec.id === cat.id);
        return {
          id: cat.id,
          title_pt: cat.title,
          title_en: enMatch ? enMatch.title : cat.title,
          description_pt: cat.description,
          description_en: enMatch ? enMatch.description : cat.description,
          sort_order: cIdx + 1,
          status: 'published',
        };
      });

      const mappedSkills: SkillItemRecord[] = [];
      ptData.skillCategories.forEach((cat) => {
        const enMatchCat = enData.skillCategories.find((ec) => ec.id === cat.id);
        cat.skills.forEach((skill, sIdx) => {
          const enMatchSkill = enMatchCat?.skills.find((es) => es.name === skill.name);
          mappedSkills.push({
            id: `skill-${cat.id}-${sIdx + 1}`,
            category_id: cat.id,
            name: skill.name,
            applied_context_pt: skill.appliedContext,
            applied_context_en: enMatchSkill ? enMatchSkill.appliedContext : skill.appliedContext,
            category_key: skill.category,
            sort_order: sIdx + 1,
            status: 'published',
          });
        });
      });

      setCategories(mappedCats);
      setSkills(mappedSkills);

      const initialExpanded: Record<string, boolean> = {};
      mappedCats.forEach((c) => {
        initialExpanded[c.id] = true;
      });
      setExpandedCatIds(initialExpanded);
    } catch (err: any) {
      console.error('Error loading skills data:', err);
      setErrorMessage(err.message || 'Erro ao carregar competências');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkillsData();
  }, []);

  const toggleCategoryExpand = (catId: string) => {
    setExpandedCatIds((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  // -------------------------------------------------------------
  // CATEGORY CRUD & HANDLERS
  // -------------------------------------------------------------
  const handleOpenNewCategoryModal = () => {
    setEditingCategory(null);
    setCatTitlePt('');
    setCatTitleEn('');
    setCatDescPt('');
    setCatDescEn('');
    setCatStatus('published');
    setCatModalLang('pt');
    setIsCatModalOpen(true);
  };

  const handleEditCategory = (category: SkillCategoryRecord) => {
    setEditingCategory(category);
    setCatTitlePt(category.title_pt);
    setCatTitleEn(category.title_en || category.title_pt);
    setCatDescPt(category.description_pt);
    setCatDescEn(category.description_en || category.description_pt);
    setCatStatus(category.status === 'draft' ? 'draft' : 'published');
    setCatModalLang('pt');
    setIsCatModalOpen(true);
  };

  const handleToggleCategoryStatus = async (cat: SkillCategoryRecord) => {
    const newStatus = cat.status === 'published' ? 'draft' : 'published';
    const updated = categories.map((c) =>
      c.id === cat.id ? { ...c, status: newStatus as any } : c
    );
    setCategories(updated);

    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase
          .from('skill_categories')
          .update({ status: newStatus, updated_at: new Date().toISOString() })
          .eq('id', cat.id);

        if (error) throw error;
      }

      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage(
        `Categoria "${cat.title_pt}" alterada para ${newStatus === 'published' ? 'PUBLICADA' : 'RASCUNHO (Oculta)'}.`
      );
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error toggling category status:', err);
      setErrorMessage(err.message || 'Falha ao atualizar status da categoria');
    }
  };

  const handleMoveCategoryOrder = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === categories.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const reordered = [...categories];
    const temp = reordered[index];
    reordered[index] = reordered[targetIndex];
    reordered[targetIndex] = temp;

    const updatedWithOrder = reordered.map((item, idx) => ({
      ...item,
      sort_order: idx + 1,
    }));
    setCategories(updatedWithOrder);

    try {
      if (isSupabaseConfigured) {
        for (const item of updatedWithOrder) {
          await supabase
            .from('skill_categories')
            .update({ sort_order: item.sort_order, updated_at: new Date().toISOString() })
            .eq('id', item.id);
        }
      }
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
    } catch (err: any) {
      console.error('Error updating category order:', err);
      setErrorMessage('Erro ao salvar nova ordem das categorias');
    }
  };

  const handleSaveCategoryModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const recordId = editingCategory
      ? editingCategory.id
      : `skill-cat-${catTitlePt.toLowerCase().replace(/[^a-z0-9]/g, '-') || Date.now()}`;
    const sortOrder = editingCategory ? editingCategory.sort_order : categories.length + 1;

    const payload: SkillCategoryRecord = {
      id: recordId,
      title_pt: catTitlePt,
      title_en: catTitleEn || catTitlePt,
      description_pt: catDescPt,
      description_en: catDescEn || catDescPt,
      sort_order: sortOrder,
      status: catStatus,
    };

    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('skill_categories').upsert(
          {
            id: payload.id,
            title_pt: payload.title_pt,
            title_en: payload.title_en,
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

      if (editingCategory) {
        setCategories(categories.map((c) => (c.id === recordId ? payload : c)));
      } else {
        setCategories([...categories, payload]);
        setExpandedCatIds((prev) => ({ ...prev, [recordId]: true }));
      }

      setIsCatModalOpen(false);
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage(`Categoria "${payload.title_pt}" salva com sucesso!`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error saving category:', err);
      setErrorMessage(err.message || 'Falha ao salvar categoria no banco');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('skill_categories').delete().eq('id', id);
        if (error) throw error;
      }

      setCategories(categories.filter((c) => c.id !== id));
      setSkills(skills.filter((s) => s.category_id !== id));
      setDeleteConfirm(null);
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage('Categoria e todas as competências associadas foram removidas.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error deleting category:', err);
      setErrorMessage(err.message || 'Erro ao remover categoria');
    }
  };

  // -------------------------------------------------------------
  // SKILL ITEM CRUD & HANDLERS
  // -------------------------------------------------------------
  const handleOpenNewSkillModal = (catId: string) => {
    setEditingSkill(null);
    setSkillTargetCatId(catId);
    setSkillName('');
    setSkillAppliedContextPt('');
    setSkillAppliedContextEn('');
    setSkillCategoryKey('infra');
    setSkillStatus('published');
    setSkillModalLang('pt');
    setIsSkillModalOpen(true);
  };

  const handleEditSkill = (item: SkillItemRecord) => {
    setEditingSkill(item);
    setSkillTargetCatId(item.category_id);
    setSkillName(item.name);
    setSkillAppliedContextPt(item.applied_context_pt);
    setSkillAppliedContextEn(item.applied_context_en || item.applied_context_pt);
    setSkillCategoryKey(item.category_key || 'infra');
    setSkillStatus(item.status === 'draft' ? 'draft' : 'published');
    setSkillModalLang('pt');
    setIsSkillModalOpen(true);
  };

  const handleToggleSkillStatus = async (item: SkillItemRecord) => {
    const newStatus = item.status === 'published' ? 'draft' : 'published';
    const updated = skills.map((s) =>
      s.id === item.id ? { ...s, status: newStatus as any } : s
    );
    setSkills(updated);

    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase
          .from('skill_items')
          .update({ status: newStatus, updated_at: new Date().toISOString() })
          .eq('id', item.id);

        if (error) throw error;
      }

      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage(
        `Competência "${item.name}" alterada para ${newStatus === 'published' ? 'PUBLICADA' : 'RASCUNHO'}.`
      );
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error toggling skill status:', err);
      setErrorMessage(err.message || 'Falha ao atualizar status da competência');
    }
  };

  const handleMoveSkillOrder = async (catId: string, itemIndex: number, direction: 'up' | 'down') => {
    const catSkills = skills.filter((s) => s.category_id === catId);
    if (direction === 'up' && itemIndex === 0) return;
    if (direction === 'down' && itemIndex === catSkills.length - 1) return;

    const targetIndex = direction === 'up' ? itemIndex - 1 : itemIndex + 1;
    const reorderedCatSkills = [...catSkills];
    const temp = reorderedCatSkills[itemIndex];
    reorderedCatSkills[itemIndex] = reorderedCatSkills[targetIndex];
    reorderedCatSkills[targetIndex] = temp;

    const updatedCatSkills = reorderedCatSkills.map((item, idx) => ({
      ...item,
      sort_order: idx + 1,
    }));

    const otherSkills = skills.filter((s) => s.category_id !== catId);
    setSkills([...otherSkills, ...updatedCatSkills]);

    try {
      if (isSupabaseConfigured) {
        for (const item of updatedCatSkills) {
          await supabase
            .from('skill_items')
            .update({ sort_order: item.sort_order, updated_at: new Date().toISOString() })
            .eq('id', item.id);
        }
      }
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
    } catch (err: any) {
      console.error('Error updating skill order:', err);
      setErrorMessage('Erro ao salvar nova ordem das competências');
    }
  };

  const handleSaveSkillModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const catSkills = skills.filter((s) => s.category_id === skillTargetCatId);
    // Use existing ID or random UUID / timestamp
    const recordId = editingSkill
      ? editingSkill.id
      : (typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `skill-${Date.now()}`);
    const sortOrder = editingSkill ? editingSkill.sort_order : catSkills.length + 1;

    const payload: SkillItemRecord = {
      id: recordId,
      category_id: skillTargetCatId,
      name: skillName,
      applied_context_pt: skillAppliedContextPt,
      applied_context_en: skillAppliedContextEn || skillAppliedContextPt,
      category_key: skillCategoryKey,
      sort_order: sortOrder,
      status: skillStatus,
    };

    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('skill_items').upsert(
          {
            id: payload.id,
            category_id: payload.category_id,
            name: payload.name,
            applied_context_pt: payload.applied_context_pt,
            applied_context_en: payload.applied_context_en,
            category_key: payload.category_key,
            sort_order: payload.sort_order,
            status: payload.status,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

        if (error) throw error;
      }

      if (editingSkill) {
        setSkills(skills.map((s) => (s.id === recordId ? payload : s)));
      } else {
        setSkills([...skills, payload]);
      }

      setIsSkillModalOpen(false);
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage(`Competência "${payload.name}" salva com sucesso!`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error saving skill item:', err);
      setErrorMessage(err.message || 'Falha ao salvar competência no banco');
    }
  };

  const handleDeleteSkill = async (id: string) => {
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('skill_items').delete().eq('id', id);
        if (error) throw error;
      }

      setSkills(skills.filter((s) => s.id !== id));
      setDeleteConfirm(null);
      window.dispatchEvent(new CustomEvent('cv_content_updated'));
      setSuccessMessage('Competência removida com sucesso.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error('Error deleting skill item:', err);
      setErrorMessage(err.message || 'Erro ao remover competência');
    }
  };

  const getCategoryTagBadge = (key: string) => {
    const found = CATEGORY_TAG_OPTIONS.find((c) => c.key === key);
    return found || CATEGORY_TAG_OPTIONS[0];
  };

  return (
    <div className="space-y-6" id="admin-skills-container">
      <AdminPageHeader
        eyebrow="Meu Currículo"
        title="Competências técnicas"
        description="Estrutura organizada por categorias e evidências práticas de aplicação, sem notas ou porcentagens arbitrárias."
        icon={<Sparkles className="w-5 h-5" />}
        actions={
          <button
            onClick={handleOpenNewCategoryModal}
            id="admin-add-skill-category-btn"
            className="inline-flex w-full sm:w-auto min-h-[44px] sm:min-h-0 items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nova categoria</span>
          </button>
        }
      />

      {/* Philosophy banner */}
      <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-700">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-semibold text-[#172033]">Diretriz de competências</span>
          <p className="text-slate-600 leading-relaxed">
            As competências são apresentadas com base em <strong>contexto real de aplicação</strong> — descrevendo onde e como cada habilidade foi utilizada na prática.
          </p>
        </div>
      </div>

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

      {/* Categories List */}
      <div className="space-y-5">
        {loading && categories.length === 0 && (
          <AdminLoadingState compact label="Carregando categorias de competências..." />
        )}

        {categories.length === 0 && !loading && (
          <AdminEmptyState
            icon={<Sparkles className="w-5 h-5" />}
            title="Nenhuma categoria cadastrada"
            description="Crie categorias para agrupar suas competências técnicas com contexto real de uso."
            action={
              <button
                onClick={handleOpenNewCategoryModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Criar primeira categoria</span>
              </button>
            }
          />
        )}

        {categories.map((category, catIdx) => {
          const isCatPublished = category.status === 'published';
          const catSkills = skills
            .filter((s) => s.category_id === category.id)
            .sort((a, b) => a.sort_order - b.sort_order);
          const isExpanded = !!expandedCatIds[category.id];

          return (
            <div
              key={category.id}
              className={`bg-white border rounded-2xl overflow-hidden transition-all shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${
                isCatPublished ? 'border-slate-200/90' : 'border-amber-200'
              }`}
            >
              {/* Category Header Row */}
              <div className={`p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b ${
                isCatPublished ? 'border-slate-100 bg-slate-50/60' : 'border-amber-200/80 bg-amber-50/40'
              }`}>
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <button
                    onClick={() => toggleCategoryExpand(category.id)}
                    className="p-2 sm:p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 cursor-pointer mt-0.5 sm:mt-0 shrink-0"
                    title={isExpanded ? 'Colapsar categoria' : 'Expandir categoria'}
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-[#2563EB]" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    )}
                  </button>

                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB] shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="break-words font-display text-sm sm:text-base font-bold text-[#172033] tracking-tight">
                        {category.title_pt}
                      </h3>
                      <span className="break-words text-xs text-slate-500 font-normal">
                        ({category.title_en})
                      </span>
                      <AdminStatusBadge
                        variant={isCatPublished ? 'published' : 'draft'}
                        label={isCatPublished ? 'Publicada' : 'Rascunho'}
                        dot
                      />
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2 sm:line-clamp-1">
                      {category.description_pt}
                    </p>
                  </div>
                </div>

                {/* Category Actions Toolbar */}
                <div className="flex flex-wrap items-center justify-end gap-1.5 w-full md:w-auto self-start md:self-center shrink-0">
                  <button
                    onClick={() => handleToggleCategoryStatus(category)}
                    id={`toggle-cat-status-${category.id}`}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      isCatPublished
                        ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                    }`}
                    title={isCatPublished ? 'Mudar categoria para rascunho' : 'Publicar categoria no site'}
                  >
                    {isCatPublished ? (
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
                    onClick={() => handleOpenNewSkillModal(category.id)}
                    id={`add-skill-to-cat-${category.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                    title="Adicionar competência nesta categoria"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nova competência</span>
                  </button>

                  <button
                    onClick={() => handleMoveCategoryOrder(catIdx, 'up')}
                    disabled={catIdx === 0}
                    className="p-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                    title="Mover categoria para cima"
                  >
                    <MoveUp className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleMoveCategoryOrder(catIdx, 'down')}
                    disabled={catIdx === categories.length - 1}
                    className="p-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 disabled:opacity-30 cursor-pointer"
                    title="Mover categoria para baixo"
                  >
                    <MoveDown className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleEditCategory(category)}
                    id={`edit-cat-${category.id}`}
                    className="p-2 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#2563EB] cursor-pointer"
                    title="Editar categoria"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() =>
                      setDeleteConfirm({
                        type: 'category',
                        id: category.id,
                        name: category.title_pt,
                      })
                    }
                    className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 cursor-pointer"
                    title="Excluir categoria"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Skills List (Accordion Content) */}
              {isExpanded && (
                <div className="p-3.5 sm:p-5 space-y-3.5 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      Competências registradas ({catSkills.length})
                    </span>
                    {catSkills.length === 0 && (
                      <span className="text-xs text-slate-400 italic">
                        Nenhuma competência cadastrada nesta categoria ainda.
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {catSkills.map((skill, sIdx) => {
                      const isSkillPublished = skill.status === 'published';
                      const badgeInfo = getCategoryTagBadge(skill.category_key);

                      return (
                        <div
                          key={skill.id}
                          className={`border rounded-xl p-3.5 sm:p-4 space-y-2.5 flex flex-col justify-between transition-colors min-w-0 ${
                            isSkillPublished
                              ? 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                              : 'bg-amber-50/35 border-amber-200'
                          }`}
                        >
                          <div className="space-y-2.5">
                            {/* Skill Header */}
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5">
                              <div className="min-w-0 flex-1">
                                <h4 className="break-words font-display text-sm font-bold text-[#172033] tracking-tight">
                                  {skill.name}
                                </h4>
                                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                  <span
                                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${badgeInfo.badgeClass}`}
                                  >
                                    {skill.category_key}
                                  </span>
                                  <AdminStatusBadge
                                    variant={isSkillPublished ? 'published' : 'draft'}
                                    label={isSkillPublished ? 'Publicado' : 'Rascunho'}
                                  />
                                </div>
                              </div>

                              {/* Action buttons */}
                              <div className="flex flex-wrap items-center gap-1 self-end sm:self-start shrink-0">
                                <button
                                  onClick={() => handleToggleSkillStatus(skill)}
                                  className={`p-2 sm:p-1.5 rounded-lg border cursor-pointer ${
                                    isSkillPublished
                                      ? 'text-slate-600 hover:text-amber-700 border-slate-200 bg-white'
                                      : 'text-emerald-700 border-emerald-200 bg-emerald-50'
                                  }`}
                                  title={isSkillPublished ? 'Ocultar do site' : 'Publicar no site'}
                                >
                                  {isSkillPublished ? (
                                    <EyeOff className="w-3 h-3" />
                                  ) : (
                                    <Eye className="w-3 h-3" />
                                  )}
                                </button>

                                <button
                                  onClick={() => handleMoveSkillOrder(category.id, sIdx, 'up')}
                                  disabled={sIdx === 0}
                                  className="p-2 sm:p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 disabled:opacity-25 cursor-pointer"
                                  title="Mover para cima"
                                >
                                  <MoveUp className="w-3 h-3" />
                                </button>

                                <button
                                  onClick={() => handleMoveSkillOrder(category.id, sIdx, 'down')}
                                  disabled={sIdx === catSkills.length - 1}
                                  className="p-2 sm:p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 disabled:opacity-25 cursor-pointer"
                                  title="Mover para baixo"
                                >
                                  <MoveDown className="w-3 h-3" />
                                </button>

                                <button
                                  onClick={() => handleEditSkill(skill)}
                                  className="p-2 sm:p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#2563EB] cursor-pointer"
                                  title="Editar competência"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>

                                <button
                                  onClick={() =>
                                    setDeleteConfirm({
                                      type: 'skill',
                                      id: skill.id,
                                      name: skill.name,
                                    })
                                  }
                                  className="p-2 sm:p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 cursor-pointer"
                                  title="Excluir competência"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            {/* Applied Context */}
                            <div className="bg-white border border-slate-200/80 p-3 rounded-lg">
                              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                                Contexto real de uso
                              </span>
                              <p className="text-xs text-slate-700 leading-relaxed">
                                {skill.applied_context_pt}
                              </p>
                            </div>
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
                {deleteConfirm.type === 'category'
                  ? 'A categoria e todas as competências associadas serão removidas permanentemente.'
                  : 'A competência selecionada será removida permanentemente.'}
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
          if (deleteConfirm.type === 'category') {
            handleDeleteCategory(deleteConfirm.id);
          } else {
            handleDeleteSkill(deleteConfirm.id);
          }
        }}
        onCancel={() => setDeleteConfirm(null)}
      />

      {/* CATEGORY MODAL (CREATE / EDIT) */}
      {isCatModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90dvh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 bg-slate-50 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 shrink-0 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
                  <Layers className="w-4 h-4" />
                </div>
                <h2 className="min-w-0 break-words font-display text-base font-bold leading-snug text-[#172033]">
                  {editingCategory ? 'Editar categoria' : 'Nova categoria de competências'}
                </h2>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
                <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setCatModalLang('pt')}
                    className={`min-h-[34px] sm:min-h-0 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      catModalLang === 'pt' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
                    }`}
                  >
                    PT
                  </button>
                  <button
                    type="button"
                    onClick={() => setCatModalLang('en')}
                    className={`min-h-[34px] sm:min-h-0 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      catModalLang === 'en' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
                    }`}
                  >
                    EN
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCatModalOpen(false)}
                  aria-label="Fechar modal"
                  className="inline-flex min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 items-center justify-center p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-[#172033] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveCategoryModal} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 min-h-0">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Título da categoria ({catModalLang.toUpperCase()})
                </label>
                <input
                  type="text"
                  value={catModalLang === 'pt' ? catTitlePt : catTitleEn}
                  onChange={(e) =>
                    catModalLang === 'pt' ? setCatTitlePt(e.target.value) : setCatTitleEn(e.target.value)
                  }
                  placeholder="Ex: Infraestrutura & Redes"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                  Descrição da categoria ({catModalLang.toUpperCase()})
                </label>
                <textarea
                  rows={2}
                  value={catModalLang === 'pt' ? catDescPt : catDescEn}
                  onChange={(e) =>
                    catModalLang === 'pt' ? setCatDescPt(e.target.value) : setCatDescEn(e.target.value)
                  }
                  placeholder="Ex: Competências práticas aplicadas no gerenciamento de redes, servidores e segurança."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none leading-relaxed"
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-xs text-[#172033] font-semibold">Status de publicação da categoria</span>
                <select
                  value={catStatus}
                  onChange={(e) => setCatStatus(e.target.value as any)}
                  className="w-full sm:w-auto bg-white border border-slate-200 rounded-lg px-3 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:outline-none focus:border-[#2563EB]"
                >
                  <option value="published">Publicado (visível no site)</option>
                  <option value="draft">Rascunho (oculto)</option>
                </select>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-2.5 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsCatModalOpen(false)}
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="save-cat-modal-btn"
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar categoria</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SKILL ITEM MODAL (CREATE / EDIT) */}
      {isSkillModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl max-h-[90dvh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 bg-slate-50 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 shrink-0 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h2 className="min-w-0 break-words font-display text-base font-bold leading-snug text-[#172033]">
                  {editingSkill ? 'Editar competência' : 'Nova competência'}
                </h2>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
                <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSkillModalLang('pt')}
                    className={`min-h-[34px] sm:min-h-0 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      skillModalLang === 'pt' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
                    }`}
                  >
                    PT
                  </button>
                  <button
                    type="button"
                    onClick={() => setSkillModalLang('en')}
                    className={`min-h-[34px] sm:min-h-0 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      skillModalLang === 'en' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
                    }`}
                  >
                    EN
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsSkillModalOpen(false)}
                  aria-label="Fechar modal"
                  className="inline-flex min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 items-center justify-center p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-[#172033] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveSkillModal} className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1 min-h-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                    Nome da competência
                  </label>
                  <input
                    type="text"
                    value={skillName}
                    onChange={(e) => setSkillName(e.target.value)}
                    placeholder="Ex: Active Directory / GPO, pfSense, TypeScript"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none font-semibold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
                    Tag de categoria técnica
                  </label>
                  <select
                    value={skillCategoryKey}
                    onChange={(e) => setSkillCategoryKey(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
                  >
                    {CATEGORY_TAG_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#172033]">
                  <Terminal className="w-4 h-4 text-[#0891B2]" />
                  <label className="text-xs font-bold">
                    Contexto real de aplicação ({skillModalLang.toUpperCase()})
                  </label>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Descreva objetivamente em que cenário real de projeto ou infraestrutura você aplicou essa habilidade.
                </p>
                <textarea
                  rows={3}
                  value={skillModalLang === 'pt' ? skillAppliedContextPt : skillAppliedContextEn}
                  onChange={(e) =>
                    skillModalLang === 'pt'
                      ? setSkillAppliedContextPt(e.target.value)
                      : setSkillAppliedContextEn(e.target.value)
                  }
                  placeholder="Ex: Implementação de regras de grupo para padronização de segurança em +300 computadores."
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none leading-relaxed"
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-xs text-[#172033] font-semibold">Status da competência</span>
                <select
                  value={skillStatus}
                  onChange={(e) => setSkillStatus(e.target.value as any)}
                  className="w-full sm:w-auto bg-white border border-slate-200 rounded-lg px-3 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:outline-none focus:border-[#2563EB]"
                >
                  <option value="published">Publicado (visível no site)</option>
                  <option value="draft">Rascunho (oculto)</option>
                </select>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 sm:gap-2.5 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsSkillModalOpen(false)}
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="save-skill-modal-btn"
                  className="w-full sm:w-auto min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar competência</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
