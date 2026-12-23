import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Plus,
  RefreshCw,
  Server,
  Sparkles,
  User,
} from 'lucide-react';
import { useAdminAuth } from '../../admin/AdminAuthContext.tsx';
import { useContent } from '../../content/ContentProvider.tsx';
import { isSupabaseConfigured, supabase } from '../../lib/supabase.ts';
import { PdfDownloadButtons } from '../../components/common/PdfDownloadButtons.tsx';
import {
  AdminContentCard,
  AdminErrorState,
  AdminLoadingState,
  AdminPageHeader,
  AdminSection,
  AdminStatusBadge,
} from '../../admin/components';

interface ModuleStatusSummary {
  key: string;
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  total: number;
  published: number;
  draft: number;
  incompletePt: number;
  incompleteEn: number;
  supportsStatus: boolean;
}

interface RecentUpdateItem {
  id: string;
  module: string;
  label: string;
  to: string;
  timestamp: string;
}

interface DashboardData {
  source: 'supabase' | 'local';
  profileName: string;
  profileCompletePt: boolean;
  profileCompleteEn: boolean;
  projectsTotal: number;
  projectsPublished: number;
  projectsDraft: number;
  projectsIncompletePt: number;
  projectsIncompleteEn: number;
  experiencesTotal: number;
  experiencesPublished: number;
  experiencesDraft: number;
  experiencesIncompletePt: number;
  experiencesIncompleteEn: number;
  infraAreasTotal: number;
  infraAreasPublished: number;
  infraAreasDraft: number;
  infraItemsTotal: number;
  infraItemsPublished: number;
  infraItemsDraft: number;
  infraIncompletePt: number;
  infraIncompleteEn: number;
  skillCategoriesTotal: number;
  skillItemsTotal: number;
  skillItemsPublished: number;
  skillItemsDraft: number;
  skillIncompletePt: number;
  skillIncompleteEn: number;
  mediaTotal: number | null;
  recentUpdates: RecentUpdateItem[];
}

const isFilled = (value: unknown): boolean => {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  if (Array.isArray(value)) {
    return value.some((item) => typeof item === 'string' && item.trim().length > 0);
  }
  return false;
};

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export const AdminDashboardPage: React.FC = () => {
  const { user, adminEmail } = useAdminAuth();
  const content = useContent();
  const location = useLocation();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const buildLocalFallback = useCallback((): DashboardData => {
    const profilePtOk =
      isFilled(content.profile.headline) &&
      isFilled(content.profile.shortSummary) &&
      content.profile.fullBio.length > 0;

    return {
      source: 'local',
      profileName: content.profile.name || '',
      profileCompletePt: content.language === 'pt' ? profilePtOk : false,
      profileCompleteEn: content.language === 'en' ? profilePtOk : false,
      projectsTotal: content.projects.length,
      projectsPublished: content.projects.length,
      projectsDraft: 0,
      projectsIncompletePt: 0,
      projectsIncompleteEn: 0,
      experiencesTotal: content.experiences.length,
      experiencesPublished: content.experiences.length,
      experiencesDraft: 0,
      experiencesIncompletePt: 0,
      experiencesIncompleteEn: 0,
      infraAreasTotal: content.infrastructureAreas.length,
      infraAreasPublished: content.infrastructureAreas.length,
      infraAreasDraft: 0,
      infraItemsTotal: content.infrastructureAreas.reduce(
        (acc, area) => acc + (area.items?.length || 0),
        0
      ),
      infraItemsPublished: content.infrastructureAreas.reduce(
        (acc, area) => acc + (area.items?.length || 0),
        0
      ),
      infraItemsDraft: 0,
      infraIncompletePt: 0,
      infraIncompleteEn: 0,
      skillCategoriesTotal: content.skillCategories.length,
      skillItemsTotal: content.skillCategories.reduce(
        (acc, cat) => acc + (cat.skills?.length || 0),
        0
      ),
      skillItemsPublished: content.skillCategories.reduce(
        (acc, cat) => acc + (cat.skills?.length || 0),
        0
      ),
      skillItemsDraft: 0,
      skillIncompletePt: 0,
      skillIncompleteEn: 0,
      mediaTotal: null,
      recentUpdates: [],
    };
  }, [content]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);

    if (!isSupabaseConfigured || !supabase) {
      setData(buildLocalFallback());
      setLoading(false);
      return;
    }

    try {
      const [
        profileRes,
        expRes,
        infraAreasRes,
        infraItemsRes,
        skillCatsRes,
        skillItemsRes,
        projectsRes,
        mediaRes,
      ] = await Promise.all([
        supabase
          .from('profiles')
          .select(
            'id, name, headline_pt, headline_en, short_summary_pt, short_summary_en, full_bio_pt, full_bio_en, updated_at'
          )
          .limit(1),
        supabase
          .from('experiences')
          .select('id, role_pt, role_en, company, status, summary_pt, summary_en, updated_at'),
        supabase
          .from('infrastructure_areas')
          .select('id, area_name_pt, area_name_en, status, updated_at'),
        supabase
          .from('infrastructure_tech_items')
          .select('id, technology, status, updated_at'),
        supabase
          .from('skill_categories')
          .select('id, title_pt, title_en, status, updated_at'),
        supabase
          .from('skill_items')
          .select('id, name, applied_context_pt, applied_context_en, status, updated_at'),
        supabase
          .from('projects')
          .select(
            'id, title, status, subtitle_pt, subtitle_en, short_summary_pt, short_summary_en, updated_at'
          ),
        supabase
          .from('media_assets')
          .select('id, file_name, uploaded_at'),
      ]);

      const queryError =
        profileRes.error ||
        expRes.error ||
        infraAreasRes.error ||
        infraItemsRes.error ||
        skillCatsRes.error ||
        skillItemsRes.error ||
        projectsRes.error ||
        mediaRes.error;

      if (queryError) {
        setErrorMsg(
          `Não foi possível carregar todas as métricas do Supabase (${queryError.message}). Exibindo os dados disponíveis.`
        );
      }

      const profileRow = profileRes.data?.[0];
      const experiences = expRes.data || [];
      const infraAreas = infraAreasRes.data || [];
      const infraItems = infraItemsRes.data || [];
      const skillCats = skillCatsRes.data || [];
      const skillItems = skillItemsRes.data || [];
      const projects = projectsRes.data || [];
      const mediaAssets = mediaRes.error ? null : mediaRes.data || [];

      const profileCompletePt = Boolean(
        profileRow &&
          isFilled(profileRow.headline_pt) &&
          isFilled(profileRow.short_summary_pt) &&
          isFilled(profileRow.full_bio_pt)
      );
      const profileCompleteEn = Boolean(
        profileRow &&
          isFilled(profileRow.headline_en) &&
          isFilled(profileRow.short_summary_en) &&
          isFilled(profileRow.full_bio_en)
      );

      const updates: RecentUpdateItem[] = [];

      if (profileRow?.updated_at) {
        updates.push({
          id: `profile-${profileRow.id}`,
          module: 'Perfil',
          label: profileRow.name || 'Perfil profissional',
          to: '/admin/perfil',
          timestamp: profileRow.updated_at,
        });
      }

      projects.forEach((item) => {
        if (item.updated_at) {
          updates.push({
            id: `project-${item.id}`,
            module: 'Projeto',
            label: item.title || 'Projeto sem título',
            to: '/admin/projetos',
            timestamp: item.updated_at,
          });
        }
      });

      experiences.forEach((item) => {
        if (item.updated_at) {
          updates.push({
            id: `exp-${item.id}`,
            module: 'Carreira',
            label: item.company
              ? `${item.role_pt || 'Cargo'} — ${item.company}`
              : item.role_pt || 'Experiência',
            to: '/admin/experiencia',
            timestamp: item.updated_at,
          });
        }
      });

      infraAreas.forEach((item) => {
        if (item.updated_at) {
          updates.push({
            id: `infra-area-${item.id}`,
            module: 'Infraestrutura',
            label: item.area_name_pt || 'Área de infraestrutura',
            to: '/admin/infraestrutura',
            timestamp: item.updated_at,
          });
        }
      });

      skillCats.forEach((item) => {
        if (item.updated_at) {
          updates.push({
            id: `skill-cat-${item.id}`,
            module: 'Competências',
            label: item.title_pt || 'Categoria',
            to: '/admin/competencias',
            timestamp: item.updated_at,
          });
        }
      });

      if (mediaAssets) {
        mediaAssets.forEach((item) => {
          if (item.uploaded_at) {
            updates.push({
              id: `media-${item.id}`,
              module: 'Mídia',
              label: item.file_name || 'Arquivo de mídia',
              to: '/admin/media',
              timestamp: item.uploaded_at,
            });
          }
        });
      }

      updates.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      setData({
        source: 'supabase',
        profileName: profileRow?.name || content.profile.name || '',
        profileCompletePt,
        profileCompleteEn,
        projectsTotal: projects.length,
        projectsPublished: projects.filter((p) => p.status === 'published').length,
        projectsDraft: projects.filter((p) => p.status === 'draft').length,
        projectsIncompletePt: projects.filter(
          (p) => !isFilled(p.title) || !isFilled(p.subtitle_pt) || !isFilled(p.short_summary_pt)
        ).length,
        projectsIncompleteEn: projects.filter(
          (p) => !isFilled(p.subtitle_en) || !isFilled(p.short_summary_en)
        ).length,
        experiencesTotal: experiences.length,
        experiencesPublished: experiences.filter((e) => e.status === 'published').length,
        experiencesDraft: experiences.filter((e) => e.status === 'draft').length,
        experiencesIncompletePt: experiences.filter(
          (e) => !isFilled(e.role_pt) || !isFilled(e.summary_pt)
        ).length,
        experiencesIncompleteEn: experiences.filter(
          (e) => !isFilled(e.role_en) || !isFilled(e.summary_en)
        ).length,
        infraAreasTotal: infraAreas.length,
        infraAreasPublished: infraAreas.filter((a) => a.status === 'published').length,
        infraAreasDraft: infraAreas.filter((a) => a.status === 'draft').length,
        infraItemsTotal: infraItems.length,
        infraItemsPublished: infraItems.filter((i) => i.status === 'published').length,
        infraItemsDraft: infraItems.filter((i) => i.status === 'draft').length,
        infraIncompletePt: infraAreas.filter((a) => !isFilled(a.area_name_pt)).length,
        infraIncompleteEn: infraAreas.filter((a) => !isFilled(a.area_name_en)).length,
        skillCategoriesTotal: skillCats.length,
        skillItemsTotal: skillItems.length,
        skillItemsPublished: skillItems.filter((i) => i.status === 'published').length,
        skillItemsDraft: skillItems.filter((i) => i.status === 'draft').length,
        skillIncompletePt:
          skillCats.filter((c) => !isFilled(c.title_pt)).length +
          skillItems.filter((i) => !isFilled(i.name) || !isFilled(i.applied_context_pt)).length,
        skillIncompleteEn:
          skillCats.filter((c) => !isFilled(c.title_en)).length +
          skillItems.filter((i) => !isFilled(i.applied_context_en)).length,
        mediaTotal: mediaAssets ? mediaAssets.length : null,
        recentUpdates: updates.slice(0, 6),
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erro ao consultar métricas do Supabase.');
      setData(buildLocalFallback());
    } finally {
      setLoading(false);
    }
  }, [buildLocalFallback, content.profile.name]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    if (location.hash === '#pdf-export' && !loading) {
      const target = document.getElementById('pdf-export');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [location.hash, loading]);

  const greetingName = useMemo(() => {
    const first = data?.profileName?.trim().split(/\s+/)[0];
    if (first) return first;
    const emailPrefix = (user?.email || adminEmail || '').split('@')[0];
    return emailPrefix || 'Administrador';
  }, [data?.profileName, user?.email, adminEmail]);

  const moduleRows: ModuleStatusSummary[] = useMemo(() => {
    if (!data) return [];
    return [
      {
        key: 'profile',
        label: 'Perfil profissional',
        to: '/admin/perfil',
        icon: User,
        total: 1,
        published: data.profileCompletePt ? 1 : 0,
        draft: 0,
        incompletePt: data.profileCompletePt ? 0 : 1,
        incompleteEn: data.profileCompleteEn ? 0 : 1,
        supportsStatus: false,
      },
      {
        key: 'experiences',
        label: 'Carreira e experiências',
        to: '/admin/experiencia',
        icon: Briefcase,
        total: data.experiencesTotal,
        published: data.experiencesPublished,
        draft: data.experiencesDraft,
        incompletePt: data.experiencesIncompletePt,
        incompleteEn: data.experiencesIncompleteEn,
        supportsStatus: true,
      },
      {
        key: 'projects',
        label: 'Projetos e cases',
        to: '/admin/projetos',
        icon: Layers,
        total: data.projectsTotal,
        published: data.projectsPublished,
        draft: data.projectsDraft,
        incompletePt: data.projectsIncompletePt,
        incompleteEn: data.projectsIncompleteEn,
        supportsStatus: true,
      },
      {
        key: 'infra',
        label: 'Infraestrutura',
        to: '/admin/infraestrutura',
        icon: Server,
        total: data.infraAreasTotal,
        published: data.infraAreasPublished,
        draft: data.infraAreasDraft,
        incompletePt: data.infraIncompletePt,
        incompleteEn: data.infraIncompleteEn,
        supportsStatus: true,
      },
      {
        key: 'skills',
        label: 'Competências',
        to: '/admin/competencias',
        icon: Sparkles,
        total: data.skillItemsTotal,
        published: data.skillItemsPublished,
        draft: data.skillItemsDraft,
        incompletePt: data.skillIncompletePt,
        incompleteEn: data.skillIncompleteEn,
        supportsStatus: true,
      },
    ];
  }, [data]);

  const quickActions = [
    {
      label: 'Editar perfil',
      description: 'Bio, headline e contatos',
      to: '/admin/perfil',
      icon: User,
      external: false,
    },
    {
      label: 'Novo projeto',
      description: 'Gerenciar cases e galeria',
      to: '/admin/projetos',
      icon: Plus,
      external: false,
    },
    {
      label: 'Adicionar experiência',
      description: 'Histórico profissional',
      to: '/admin/experiencia',
      icon: Briefcase,
      external: false,
    },
    {
      label: 'Gerenciar competências',
      description: 'Categorias e stack técnico',
      to: '/admin/competencias',
      icon: Sparkles,
      external: false,
    },
    {
      label: 'Biblioteca de mídia',
      description: 'Imagens e uploads',
      to: '/admin/media',
      icon: ImageIcon,
      external: false,
    },
    {
      label: 'Currículo público',
      description: 'Abrir versão publicada',
      to: '/',
      icon: ExternalLink,
      external: true,
    },
  ];

  if (loading && !data) {
    return <AdminLoadingState label="Carregando painel administrativo..." />;
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Visão Geral"
        title={`Olá, ${greetingName}`}
        description="Acompanhe os registros reais do seu currículo bilíngue, revise pendências de conteúdo e exporte versões atualizadas em PDF."
        actions={
          <>
            <button
              type="button"
              onClick={fetchDashboardData}
              disabled={loading}
              className="inline-flex w-full sm:w-auto min-h-[40px] sm:min-h-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${loading ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
            <Link
              to="/admin/perfil"
              className="inline-flex w-full sm:w-auto min-h-[40px] sm:min-h-0 items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] shadow-xs"
            >
              <User className="h-3.5 w-3.5 shrink-0" />
              <span>Editar perfil</span>
            </Link>
          </>
        }
      />

      {errorMsg && (
        <AdminErrorState
          title="Aviso de sincronização"
          message={errorMsg}
          onRetry={fetchDashboardData}
          onDismiss={() => setErrorMsg(null)}
        />
      )}

      {data?.source === 'local' && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          O Supabase não está configurado neste ambiente. Os números abaixo refletem o conteúdo carregado localmente no site; histórico de alterações e validação por idioma ficam disponíveis quando conectado ao banco.
        </div>
      )}

      {/* Real KPI Cards */}
      {data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Link to="/admin/projetos" className="group block min-w-0">
            <AdminContentCard interactive padding="md" className="h-full">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-medium text-slate-500">Projetos</p>
                  <p className="font-display text-3xl font-bold tracking-tight text-[#172033]">
                    {data.projectsTotal}
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                  <Layers className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                <span className="min-w-0">
                  {data.projectsPublished} publicado{data.projectsPublished === 1 ? '' : 's'}
                  {data.projectsDraft > 0 ? ` · ${data.projectsDraft} rascunho` : ''}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
              </div>
            </AdminContentCard>
          </Link>

          <Link to="/admin/experiencia" className="group block min-w-0">
            <AdminContentCard interactive padding="md" className="h-full">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-medium text-slate-500">Experiências</p>
                  <p className="font-display text-3xl font-bold tracking-tight text-[#172033]">
                    {data.experiencesTotal}
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-[#0891B2]">
                  <Briefcase className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                <span className="min-w-0">
                  {data.experiencesPublished} publicada{data.experiencesPublished === 1 ? '' : 's'}
                  {data.experiencesDraft > 0 ? ` · ${data.experiencesDraft} rascunho` : ''}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
              </div>
            </AdminContentCard>
          </Link>

          <Link to="/admin/competencias" className="group block min-w-0">
            <AdminContentCard interactive padding="md" className="h-full">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-medium text-slate-500">Competências</p>
                  <p className="font-display text-3xl font-bold tracking-tight text-[#172033]">
                    {data.skillItemsTotal}
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Sparkles className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                <span className="min-w-0">
                  {data.skillCategoriesTotal} categoria{data.skillCategoriesTotal === 1 ? '' : 's'}
                  {data.skillItemsDraft > 0 ? ` · ${data.skillItemsDraft} rascunho` : ''}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
              </div>
            </AdminContentCard>
          </Link>

          <Link to="/admin/media" className="group block min-w-0">
            <AdminContentCard interactive padding="md" className="h-full">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-medium text-slate-500">Biblioteca de mídia</p>
                  <p className="font-display text-3xl font-bold tracking-tight text-[#172033]">
                    {data.mediaTotal === null ? '—' : data.mediaTotal}
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#172033]">
                  <ImageIcon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                <span className="min-w-0">
                  {data.mediaTotal === null
                    ? 'Disponível com Supabase'
                    : `${data.mediaTotal} arquivo${data.mediaTotal === 1 ? '' : 's'} no Storage`}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#2563EB]" />
              </div>
            </AdminContentCard>
          </Link>
        </div>
      )}

      {/* Main Split Grid: Curriculum Status + Quick Actions / Recent Updates */}
      {data && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Curriculum Status Table */}
          <div className="lg:col-span-7">
            <AdminSection
              title="Estado do currículo"
              description="Situação de publicação e preenchimento bilíngue (PT/EN) validada diretamente nos campos salvos."
            >
              <AdminContentCard padding="none" className="overflow-hidden">
                <div className="divide-y divide-slate-100">
                  {moduleRows.map((row) => {
                    const Icon = row.icon;
                    const ptOk = row.incompletePt === 0 && row.total > 0;
                    const enOk = row.incompleteEn === 0 && row.total > 0;
                    const showLangChecks = data.source === 'supabase';

                    return (
                      <Link
                        key={row.key}
                        to={row.to}
                        className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#172033]">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#172033]">
                              {row.label}
                            </p>
                            <p className="text-xs text-slate-500">
                              {row.supportsStatus ? (
                                <>
                                  {row.published} publicado{row.published === 1 ? '' : 's'}
                                  {row.draft > 0 && ` · ${row.draft} em rascunho`}
                                  {row.total === 0 && ' · Nenhum registro'}
                                </>
                              ) : row.incompletePt === 0 && row.incompleteEn === 0 ? (
                                'Campos principais preenchidos em PT e EN'
                              ) : (
                                'Verifique os campos obrigatórios de apresentação'
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:justify-end shrink-0">
                          {showLangChecks ? (
                            <>
                              <AdminStatusBadge
                                variant={ptOk ? 'complete' : 'incomplete'}
                                label={
                                  ptOk
                                    ? 'PT OK'
                                    : `PT: ${row.incompletePt} pend.`
                                }
                                icon={
                                  ptOk ? (
                                    <CheckCircle2 className="h-3 w-3" />
                                  ) : undefined
                                }
                              />
                              <AdminStatusBadge
                                variant={enOk ? 'complete' : 'incomplete'}
                                label={
                                  enOk
                                    ? 'EN OK'
                                    : `EN: ${row.incompleteEn} pend.`
                                }
                                icon={
                                  enOk ? (
                                    <CheckCircle2 className="h-3 w-3" />
                                  ) : undefined
                                }
                              />
                            </>
                          ) : (
                            <AdminStatusBadge
                              variant="neutral"
                              label={`${row.total} ${row.total === 1 ? 'item' : 'itens'}`}
                            />
                          )}
                          <ArrowRight className="h-4 w-4 text-slate-400" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </AdminContentCard>
            </AdminSection>
          </div>

          {/* Right Column: Quick Actions + Real Recent Updates */}
          <div className="space-y-6 lg:col-span-5">
            <AdminSection
              title="Ações rápidas"
              description="Acesso direto às tarefas mais frequentes."
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  const cardClasses =
                    'group flex items-start gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5 transition-all hover:border-[#2563EB]/40 hover:shadow-xs';

                  if (action.external) {
                    return (
                      <a
                        key={action.label}
                        href={action.to}
                        target="_blank"
                        rel="noreferrer"
                        className={cardClasses}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#172033] transition-colors group-hover:bg-blue-50 group-hover:text-[#2563EB]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#172033]">
                            {action.label}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {action.description}
                          </p>
                        </div>
                      </a>
                    );
                  }

                  return (
                    <Link key={action.label} to={action.to} className={cardClasses}>
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[#172033] transition-colors group-hover:bg-blue-50 group-hover:text-[#2563EB]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#172033]">
                          {action.label}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {action.description}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </AdminSection>

            <AdminSection
              title="Últimas alterações"
              description="Datas registradas diretamente pelo banco de dados."
            >
              <AdminContentCard padding="none" className="overflow-hidden">
                {data.recentUpdates.length === 0 ? (
                  <div className="px-5 py-7 text-center text-xs text-slate-500">
                    {data.source === 'supabase'
                      ? 'Nenhuma data de atualização encontrada nos registros ainda.'
                      : 'Conecte o Supabase para visualizar o histórico real de atualizações.'}
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {data.recentUpdates.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={item.to}
                          className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-50/80"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#172033]">
                              {item.label}
                            </p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500">
                              <Clock className="h-3 w-3 shrink-0 text-slate-400" />
                              <span>{item.module}</span>
                              <span>·</span>
                              <span>{formatRelativeDate(item.timestamp)}</span>
                            </p>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </AdminContentCard>
            </AdminSection>
          </div>
        </div>
      )}

      {/* PDF Export Section (Reuses existing PdfDownloadButtons / pdfGenerator) */}
      <AdminSection
        id="pdf-export"
        title="Currículo PDF"
        description="Gere versões prontas para envio sem sair do painel."
        className="scroll-mt-24"
      >
        <PdfDownloadButtons variant="admin" />
      </AdminSection>
    </div>
  );
};
