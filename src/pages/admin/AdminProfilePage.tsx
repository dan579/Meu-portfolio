import React, { useState, useEffect } from 'react';
import { useProfile } from '../../content/ContentProvider.tsx';
import { ptData } from '../../content/data/pt.ts';
import { enData } from '../../content/data/en.ts';
import { isSupabaseConfigured, supabase } from '../../lib/supabase.ts';
import { useAdminAuth } from '../../admin/AdminAuthContext.tsx';
import { MediaPicker } from '../../admin/components/MediaPicker.tsx';
import { MediaAsset } from '../../content/types.ts';
import {
  AdminConfirmDialog,
  AdminErrorState,
  AdminPageHeader,
  AdminStatusBadge,
} from '../../admin/components';
import {
  User,
  Save,
  Check,
  AlertCircle,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  GraduationCap,
  Award,
  Globe,
  Layers,
  Sparkles,
  Image as ImageIcon,
  Camera,
  UploadCloud,
  X,
  Shield,
  ShieldCheck,
  UserPlus,
  KeyRound,
  Lock
} from 'lucide-react';
import { EducationItem, CertificationItem } from '../../content/types.ts';

export const AdminProfilePage: React.FC = () => {
  const currentProfile = useProfile();
  const { user: authUser, authorizedAdmins, addAdmin, removeAdmin } = useAdminAuth();

  // Active language tab for editing bilingual fields
  const [activeLangTab, setActiveLangTab] = useState<'pt' | 'en'>('pt');

  // Form states
  const [name, setName] = useState(currentProfile.name);
  const [shortName, setShortName] = useState(currentProfile.shortName);
  const [initials, setInitials] = useState(currentProfile.initials);
  const [avatarMediaId, setAvatarMediaId] = useState<string | null>(currentProfile.avatarMediaId || null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(currentProfile.photoUrl || null);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [location, setLocation] = useState(currentProfile.location);
  const [email, setEmail] = useState(currentProfile.email);
  const [linkedin, setLinkedin] = useState(currentProfile.linkedin);
  const [linkedinDisplay, setLinkedinDisplay] = useState(currentProfile.linkedinDisplay);
  const [github, setGithub] = useState(currentProfile.github);
  const [githubDisplay, setGithubDisplay] = useState(currentProfile.githubDisplay);

  // Admin accounts state
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminActionLoading, setAdminActionLoading] = useState(false);
  const [adminActionMessage, setAdminActionMessage] = useState<string | null>(null);
  const [adminActionError, setAdminActionError] = useState<string | null>(null);
  const [adminToRemoveEmail, setAdminToRemoveEmail] = useState<string | null>(null);

  // Helper checkers to avoid displaying outdated prompt v1 or transition texts
  const isOutdatedHeadline = (h?: string) => !h || h.toLowerCase().includes('transição') || h.toLowerCase().includes('transition') || h.includes('Analista de Sistemas & Infraestrutura • Redes') || h.includes('Systems & Infrastructure Analyst • Networks');
  const isOutdatedAvailability = (a?: string) => !a || a.toLowerCase().includes('transição') || a.toLowerCase().includes('transition') || a.includes('em Sistemas, Infraestrutura e Desenvolvimento') || a.includes('in Systems, Infrastructure and Development');
  const isOutdatedShortSummary = (s?: string) => !s || s.includes('expandindo competências em desenvolvimento') || s.includes('expanding capabilities into modern software');
  const isOutdatedBio = (bio?: string[] | string) => {
    if (!bio) return true;
    const arr = Array.isArray(bio) ? bio : [bio];
    return arr.some(p => p.toLowerCase().includes('transição') || p.toLowerCase().includes('transition') || p.includes('atuação combinada em infraestrutura') || p.includes('working across infrastructure, networks'));
  };

  // Bilingual Roles & Bio
  const [currentRolePt, setCurrentRolePt] = useState(currentProfile.currentRole || ptData.profile.currentRole);
  const [currentRoleEn, setCurrentRoleEn] = useState(enData.profile.currentRole);
  const [targetRolePt, setTargetRolePt] = useState(currentProfile.targetRole || ptData.profile.targetRole);
  const [targetRoleEn, setTargetRoleEn] = useState(enData.profile.targetRole);
  const [headlinePt, setHeadlinePt] = useState(
    !isOutdatedHeadline(currentProfile.headline) ? currentProfile.headline : ptData.profile.headline
  );
  const [headlineEn, setHeadlineEn] = useState(enData.profile.headline);
  const [shortSummaryPt, setShortSummaryPt] = useState(
    !isOutdatedShortSummary(currentProfile.shortSummary) ? currentProfile.shortSummary : ptData.profile.shortSummary
  );
  const [shortSummaryEn, setShortSummaryEn] = useState(enData.profile.shortSummary);
  const [fullBioPtText, setFullBioPtText] = useState(
    !isOutdatedBio(currentProfile.fullBio) ? currentProfile.fullBio.join('\n\n') : ptData.profile.fullBio.join('\n\n')
  );
  const [fullBioEnText, setFullBioEnText] = useState(enData.profile.fullBio.join('\n\n'));
  const [availabilityPt, setAvailabilityPt] = useState(
    !isOutdatedAvailability(currentProfile.availability) ? currentProfile.availability : ptData.profile.availability
  );
  const [availabilityEn, setAvailabilityEn] = useState(enData.profile.availability);

  // Education list
  const [educationList, setEducationList] = useState<EducationItem[]>(currentProfile.education || []);

  // Certifications list
  const [certificationsList, setCertificationsList] = useState<CertificationItem[]>(currentProfile.certifications || []);

  // Saving state & feedback
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleAddAuthorizedAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newAdminEmail.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      setAdminActionError('Informe um e-mail de administrador válido.');
      return;
    }
    setAdminActionLoading(true);
    setAdminActionError(null);
    setAdminActionMessage(null);
    const { error } = await addAdmin(clean);
    setAdminActionLoading(false);
    if (error) {
      setAdminActionError(error.message || 'Falha ao autorizar novo administrador.');
    } else {
      setNewAdminEmail('');
      setAdminActionMessage(`E-mail ${clean} adicionado à lista de administradores autorizados.`);
      setTimeout(() => setAdminActionMessage(null), 4000);
    }
  };

  const handleRemoveAuthorizedAdmin = (adminToRemove: string) => {
    if (authorizedAdmins.length <= 1) {
      setAdminActionError('Operação negada: Não é permitido remover o único administrador restante.');
      return;
    }
    setAdminToRemoveEmail(adminToRemove);
  };

  const confirmRemoveAuthorizedAdmin = async () => {
    if (!adminToRemoveEmail) return;
    setAdminActionLoading(true);
    setAdminActionError(null);
    setAdminActionMessage(null);
    const targetEmail = adminToRemoveEmail;
    const { error } = await removeAdmin(targetEmail);
    setAdminActionLoading(false);
    setAdminToRemoveEmail(null);
    if (error) {
      setAdminActionError(error.message || 'Falha ao remover administrador.');
    } else {
      setAdminActionMessage(`E-mail ${targetEmail} removido com sucesso.`);
      setTimeout(() => setAdminActionMessage(null), 4000);
    }
  };

  // Sync with initial profile if loaded
  useEffect(() => {
    setName(currentProfile.name);
    setShortName(currentProfile.shortName);
    setInitials(currentProfile.initials);
    setAvatarMediaId(currentProfile.avatarMediaId || null);
    setAvatarUrl(currentProfile.photoUrl || null);
    setLocation(currentProfile.location);
    setEmail(currentProfile.email);
    setLinkedin(currentProfile.linkedin);
    setLinkedinDisplay(currentProfile.linkedinDisplay);
    setGithub(currentProfile.github);
    setGithubDisplay(currentProfile.githubDisplay);
    setEducationList(currentProfile.education || []);
    setCertificationsList(currentProfile.certifications || []);

    if (currentProfile.headline && !isOutdatedHeadline(currentProfile.headline)) {
      setHeadlinePt(currentProfile.headline);
    }
    if (currentProfile.availability && !isOutdatedAvailability(currentProfile.availability)) {
      setAvailabilityPt(currentProfile.availability);
    }
    if (currentProfile.shortSummary && !isOutdatedShortSummary(currentProfile.shortSummary)) {
      setShortSummaryPt(currentProfile.shortSummary);
    }
    if (currentProfile.fullBio?.length && !isOutdatedBio(currentProfile.fullBio)) {
      setFullBioPtText(currentProfile.fullBio.join('\n\n'));
    }
  }, [currentProfile]);

  // Load bilingual profile fields from Supabase if available
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    async function loadDbProfile() {
      try {
        const { data: dbProfile } = await supabase.from('profiles').select('*').limit(1).maybeSingle();
        if (dbProfile) {
          if (dbProfile.headline_pt && !isOutdatedHeadline(dbProfile.headline_pt)) {
            setHeadlinePt(dbProfile.headline_pt);
          } else {
            setHeadlinePt(ptData.profile.headline);
          }
          if (dbProfile.headline_en && !isOutdatedHeadline(dbProfile.headline_en)) {
            setHeadlineEn(dbProfile.headline_en);
          } else {
            setHeadlineEn(enData.profile.headline);
          }
          if (dbProfile.availability_pt && !isOutdatedAvailability(dbProfile.availability_pt)) {
            setAvailabilityPt(dbProfile.availability_pt);
          } else {
            setAvailabilityPt(ptData.profile.availability);
          }
          if (dbProfile.availability_en && !isOutdatedAvailability(dbProfile.availability_en)) {
            setAvailabilityEn(dbProfile.availability_en);
          } else {
            setAvailabilityEn(enData.profile.availability);
          }
          if (dbProfile.short_summary_pt && !isOutdatedShortSummary(dbProfile.short_summary_pt)) {
            setShortSummaryPt(dbProfile.short_summary_pt);
          } else {
            setShortSummaryPt(ptData.profile.shortSummary);
          }
          if (dbProfile.short_summary_en && !isOutdatedShortSummary(dbProfile.short_summary_en)) {
            setShortSummaryEn(dbProfile.short_summary_en);
          } else {
            setShortSummaryEn(enData.profile.shortSummary);
          }
          if (dbProfile.current_role_pt) setCurrentRolePt(dbProfile.current_role_pt);
          if (dbProfile.current_role_en) setCurrentRoleEn(dbProfile.current_role_en);
          if (dbProfile.target_role_pt) setTargetRolePt(dbProfile.target_role_pt);
          if (dbProfile.target_role_en) setTargetRoleEn(dbProfile.target_role_en);
          if (Array.isArray(dbProfile.full_bio_pt) && dbProfile.full_bio_pt.length > 0 && !isOutdatedBio(dbProfile.full_bio_pt)) {
            setFullBioPtText(dbProfile.full_bio_pt.join('\n\n'));
          } else {
            setFullBioPtText(ptData.profile.fullBio.join('\n\n'));
          }
          if (Array.isArray(dbProfile.full_bio_en) && dbProfile.full_bio_en.length > 0 && !isOutdatedBio(dbProfile.full_bio_en)) {
            setFullBioEnText(dbProfile.full_bio_en.join('\n\n'));
          } else {
            setFullBioEnText(enData.profile.fullBio.join('\n\n'));
          }
        }
      } catch (err) {
        console.warn('Could not load bilingual profile from Supabase:', err);
      }
    }
    loadDbProfile();
  }, []);

  // Education helpers
  const handleAddEducation = () => {
    const newEdu: EducationItem = {
      id: `edu-${Date.now()}`,
      institution: 'Instituição de Ensino',
      degree: 'Bacharelado / Graduação',
      field: 'Engenharia de Software / TI',
      period: '2024 — 2028',
      status: 'Em andamento',
      description: 'Descrição do curso e disciplinas principais.',
      highlights: ['Destaque acadêmico ou projeto prático'],
    };
    setEducationList([...educationList, newEdu]);
  };

  const handleUpdateEducation = (index: number, updated: Partial<EducationItem>) => {
    const updatedList = [...educationList];
    updatedList[index] = { ...updatedList[index], ...updated };
    setEducationList(updatedList);
  };

  const handleDeleteEducation = (index: number) => {
    setEducationList(educationList.filter((_, i) => i !== index));
  };

  const handleMoveEducation = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === educationList.length - 1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...educationList];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setEducationList(updated);
  };

  // Certification helpers
  const handleAddCertification = () => {
    const newCert: CertificationItem = {
      id: `cert-${Date.now()}`,
      name: 'Nova Certificação Técnica',
      issuer: 'Emissor / Instituição',
      year: new Date().getFullYear().toString(),
    };
    setCertificationsList([...certificationsList, newCert]);
  };

  const handleUpdateCertification = (index: number, updated: Partial<CertificationItem>) => {
    const updatedList = [...certificationsList];
    updatedList[index] = { ...updatedList[index], ...updated };
    setCertificationsList(updatedList);
  };

  const handleDeleteCertification = (index: number) => {
    setCertificationsList(certificationsList.filter((_, i) => i !== index));
  };

  const handleMoveCertification = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === certificationsList.length - 1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...certificationsList];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setCertificationsList(updated);
  };

  // Submit Handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    setSaving(true);

    try {
      const bioPtArray = fullBioPtText.split('\n\n').map(p => p.trim()).filter(Boolean);
      const bioEnArray = fullBioEnText.split('\n\n').map(p => p.trim()).filter(Boolean);

      if (isSupabaseConfigured) {
        // 1. Upsert profile in Supabase using ID lookup to prevent conflict errors
        const { data: existingProfile } = await supabase
          .from('profiles')
          .select('id')
          .limit(1)
          .maybeSingle();

        const profilePayload = {
          name,
          short_name: shortName,
          initials,
          avatar_media_id: avatarMediaId || null,
          current_role_pt: currentRolePt,
          current_role_en: currentRoleEn,
          target_role_pt: targetRolePt,
          target_role_en: targetRoleEn,
          headline_pt: headlinePt,
          headline_en: headlineEn,
          short_summary_pt: shortSummaryPt,
          short_summary_en: shortSummaryEn,
          full_bio_pt: bioPtArray,
          full_bio_en: bioEnArray,
          location,
          email,
          linkedin,
          linkedin_display: linkedinDisplay,
          github,
          github_display: githubDisplay,
          availability_pt: availabilityPt,
          availability_en: availabilityEn,
          updated_at: new Date().toISOString(),
        };

        const { error: profileError } = existingProfile?.id
          ? await supabase.from('profiles').update(profilePayload).eq('id', existingProfile.id)
          : await supabase.from('profiles').insert(profilePayload);

        if (profileError) {
          throw profileError;
        }

        // 2. Synchronize contact_info table for useContact() and /contato public page
        const { data: existingContact } = await supabase
          .from('contact_info')
          .select('id')
          .limit(1)
          .maybeSingle();

        const contactPayload = {
          email,
          location,
          linkedin: linkedinDisplay,
          linkedin_url: linkedin,
          github: githubDisplay,
          github_url: github,
          city_state_country_pt: location,
          city_state_country_en: location,
          availability_status_pt: availabilityPt,
          availability_status_en: availabilityEn,
          updated_at: new Date().toISOString(),
        };

        if (existingContact?.id) {
          await supabase
            .from('contact_info')
            .update(contactPayload)
            .eq('id', existingContact.id);
        } else {
          await supabase
            .from('contact_info')
            .insert({
              ...contactPayload,
              preferred_contact_pt: 'E-mail e LinkedIn',
              preferred_contact_en: 'Email & LinkedIn',
              message_note_pt:
                'Busco oportunidades para aplicar e expandir minhas competências em suporte corporativo, administração de redes, servidores e engenharia de software.',
              message_note_en:
                'I am looking for opportunities to apply and expand my competencies in enterprise support, networking, server administration, and software engineering.',
            });
        }

        // Save education items
        for (let i = 0; i < educationList.length; i++) {
          const edu = educationList[i];
          await supabase.from('education_items').upsert({
            id: edu.id,
            institution: edu.institution,
            degree_pt: edu.degree,
            degree_en: edu.degree,
            field_pt: edu.field,
            field_en: edu.field,
            period_pt: edu.period,
            period_en: edu.period,
            status_pt: edu.status,
            status_en: edu.status,
            description_pt: edu.description || '',
            description_en: edu.description || '',
            highlights_pt: edu.highlights || [],
            highlights_en: edu.highlights || [],
            sort_order: i + 1,
            status: 'published',
            updated_at: new Date().toISOString(),
          });
        }

        // Save certifications
        for (let i = 0; i < certificationsList.length; i++) {
          const c = certificationsList[i];
          await supabase.from('certification_items').upsert({
            id: c.id,
            name_pt: c.name,
            name_en: c.name,
            issuer: c.issuer,
            year: c.year,
            credential_url: c.credentialUrl || '',
            badge: c.badge || '',
            sort_order: i + 1,
            status: 'published',
            updated_at: new Date().toISOString(),
          });
        }
      }

      // Trigger custom update event so CloudContentProvider syncs in real-time
      window.dispatchEvent(new CustomEvent('cv_content_updated'));

      setSuccessMessage('Perfil e foco de atuação salvos com sucesso!');
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      console.error('Error saving profile:', err);
      setErrorMessage(err.message || 'Falha ao salvar dados do perfil no banco');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveProfile} className="space-y-6" id="admin-profile-form">
      <AdminPageHeader
        eyebrow="Meu Currículo"
        title="Perfil profissional"
        description="Gerencie sua apresentação, foto oficial, contatos, headline bilíngue, trajetória, formação, certificações e administradores autorizados."
        icon={<User className="w-5 h-5" />}
        actions={
          <button
            type="submit"
            disabled={saving}
            id="profile-save-btn"
            className="inline-flex w-full sm:w-auto min-h-[44px] sm:min-h-0 items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-xs transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Salvando...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Salvar alterações</span>
              </>
            )}
          </button>
        }
      />

      {/* Alert Notifications */}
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

      {/* Language Switcher Tabs for Multilingual fields */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200/90 p-3 rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#172033] pl-1">
          <Globe className="w-4 h-4 text-[#2563EB]" />
          <span>Idioma dos textos descritivos</span>
        </div>

        <div className="flex w-full sm:w-auto items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setActiveLangTab('pt')}
            className={`flex-1 sm:flex-initial min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeLangTab === 'pt'
                ? 'bg-[#2563EB] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#172033]'
            }`}
          >
            Português (PT-BR)
          </button>
          <button
            type="button"
            onClick={() => setActiveLangTab('en')}
            className={`flex-1 sm:flex-initial min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeLangTab === 'en'
                ? 'bg-[#2563EB] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#172033]'
            }`}
          >
            English (EN-US)
          </button>
        </div>
      </div>

      {/* 1. Identification & Contact */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 space-y-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <h2 className="font-display text-sm font-bold text-[#172033] flex items-center gap-2 border-b border-slate-100 pb-3">
          <User className="w-4 h-4 text-[#2563EB]" />
          <span>1. Dados cadastrais, foto e contato</span>
        </h2>

        {/* Photo Avatar Management via Supabase Storage MediaPicker */}
        <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5">
          {/* Round Avatar Preview */}
          <div className="relative shrink-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-[#2563EB] via-blue-500 to-[#06B6D4] p-[2px] shadow-md overflow-hidden flex items-center justify-center">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name || 'Avatar'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover bg-white"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-[#172033] flex items-center justify-center text-2xl font-extrabold text-white tracking-wider">
                  {initials || 'DS'}
                </div>
              )}
            </div>
            {avatarUrl && (
              <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" title="Foto ativa vinculada" />
            )}
          </div>

          {/* Photo Controls & Recommendations */}
          <div className="space-y-3 flex-1 min-w-0 w-full">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-[#172033]">Foto de perfil oficial</h3>
                <AdminStatusBadge variant="info" label="Supabase Storage" />
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Gerenciada como arquivo real no Storage e exibida na apresentação pública e no currículo.
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Recomendado: imagem quadrada (1:1), mínimo 400×400 px, até 5 MB (JPG, PNG, WEBP, SVG).
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                id="btn-change-avatar"
                onClick={() => setIsMediaPickerOpen(true)}
                className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-2 px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{avatarUrl ? 'Alterar foto' : 'Selecionar foto'}</span>
              </button>

              {avatarUrl && (
                <button
                  type="button"
                  id="btn-remove-avatar"
                  onClick={() => {
                    setAvatarMediaId(null);
                    setAvatarUrl(null);
                  }}
                  className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-700 hover:text-rose-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  <span>Remover foto</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Nome completo
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Nome de exibição
            </label>
            <input
              type="text"
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Iniciais (avatar)
            </label>
            <input
              type="text"
              value={initials}
              onChange={(e) => setInitials(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
              maxLength={4}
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
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              E-mail de contato
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Status de disponibilidade
            </label>
            {activeLangTab === 'pt' ? (
              <input
                type="text"
                value={availabilityPt}
                onChange={(e) => setAvailabilityPt(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
                required
              />
            ) : (
              <input
                type="text"
                value={availabilityEn}
                onChange={(e) => setAvailabilityEn(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
                required
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              LinkedIn URL
            </label>
            <input
              type="text"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              GitHub URL
            </label>
            <input
              type="text"
              value={github}
              onChange={(e) => setGithub(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 2. Headline & Biografia */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="font-display text-sm font-bold text-[#172033] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#2563EB]" />
            <span>2. Cargos, headline e biografia</span>
          </h2>
          <AdminStatusBadge
            variant="bilingual"
            label={`Editando: ${activeLangTab === 'pt' ? 'Português' : 'English'}`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Cargo atual ({activeLangTab.toUpperCase()})
            </label>
            <input
              type="text"
              value={activeLangTab === 'pt' ? currentRolePt : currentRoleEn}
              onChange={(e) =>
                activeLangTab === 'pt' ? setCurrentRolePt(e.target.value) : setCurrentRoleEn(e.target.value)
              }
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
              Cargo alvo ({activeLangTab.toUpperCase()})
            </label>
            <input
              type="text"
              value={activeLangTab === 'pt' ? targetRolePt : targetRoleEn}
              onChange={(e) =>
                activeLangTab === 'pt' ? setTargetRolePt(e.target.value) : setTargetRoleEn(e.target.value)
              }
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            Headline profissional ({activeLangTab.toUpperCase()})
          </label>
          <input
            type="text"
            value={activeLangTab === 'pt' ? headlinePt : headlineEn}
            onChange={(e) =>
              activeLangTab === 'pt' ? setHeadlinePt(e.target.value) : setHeadlineEn(e.target.value)
            }
            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            Resumo curto ({activeLangTab.toUpperCase()})
          </label>
          <textarea
            rows={2}
            value={activeLangTab === 'pt' ? shortSummaryPt : shortSummaryEn}
            onChange={(e) =>
              activeLangTab === 'pt' ? setShortSummaryPt(e.target.value) : setShortSummaryEn(e.target.value)
            }
            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none leading-relaxed"
            required
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1.5">
            Biografia completa (parágrafos separados por linha em branco · {activeLangTab.toUpperCase()})
          </label>
          <textarea
            rows={5}
            value={activeLangTab === 'pt' ? fullBioPtText : fullBioEnText}
            onChange={(e) =>
              activeLangTab === 'pt' ? setFullBioPtText(e.target.value) : setFullBioEnText(e.target.value)
            }
            className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 focus:outline-none leading-relaxed"
            required
          />
        </div>
      </section>

      {/* 3. Formação Acadêmica (Education) */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="font-display text-sm font-bold text-[#172033] flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-[#2563EB]" />
            <span>3. Formação acadêmica ({educationList.length})</span>
          </h2>

          <button
            type="button"
            onClick={handleAddEducation}
            id="add-education-item-btn"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-[#172033] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Adicionar curso</span>
          </button>
        </div>

        <div className="space-y-3">
          {educationList.map((edu, index) => (
            <div
              key={edu.id || index}
              className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-2">
                <span className="text-xs font-bold text-[#172033]">Formação #{index + 1}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMoveEducation(index, 'up')}
                    disabled={index === 0}
                    className="p-2 sm:p-1.5 min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#172033] disabled:opacity-30 cursor-pointer"
                    title="Mover para cima"
                  >
                    <MoveUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveEducation(index, 'down')}
                    disabled={index === educationList.length - 1}
                    className="p-2 sm:p-1.5 min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#172033] disabled:opacity-30 cursor-pointer"
                    title="Mover para baixo"
                  >
                    <MoveDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteEducation(index)}
                    className="p-2 sm:p-1.5 min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Remover"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Instituição</label>
                  <input
                    type="text"
                    value={edu.institution}
                    onChange={(e) => handleUpdateEducation(index, { institution: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Curso / Grau</label>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => handleUpdateEducation(index, { degree: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Área / Campo</label>
                  <input
                    type="text"
                    value={edu.field}
                    onChange={(e) => handleUpdateEducation(index, { field: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Período</label>
                  <input
                    type="text"
                    value={edu.period}
                    onChange={(e) => handleUpdateEducation(index, { period: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Status</label>
                  <input
                    type="text"
                    value={edu.status}
                    onChange={(e) => handleUpdateEducation(index, { status: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Certificações (Certifications) */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="font-display text-sm font-bold text-[#172033] flex items-center gap-2">
            <Award className="w-4 h-4 text-[#2563EB]" />
            <span>4. Certificações e cursos técnicos ({certificationsList.length})</span>
          </h2>

          <button
            type="button"
            onClick={handleAddCertification}
            id="add-cert-item-btn"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-[#172033] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Adicionar certificação</span>
          </button>
        </div>

        <div className="space-y-3">
          {certificationsList.map((c, index) => (
            <div
              key={c.id || index}
              className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 w-full">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Nome da certificação</label>
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) => handleUpdateCertification(index, { name: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Emissor / Órgão</label>
                  <input
                    type="text"
                    value={c.issuer}
                    onChange={(e) => handleUpdateCertification(index, { issuer: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-1">Ano de conclusão</label>
                  <input
                    type="text"
                    value={c.year}
                    onChange={(e) => handleUpdateCertification(index, { year: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => handleMoveCertification(index, 'up')}
                  disabled={index === 0}
                  className="p-2 sm:p-1.5 min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#172033] disabled:opacity-30 cursor-pointer"
                >
                  <MoveUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMoveCertification(index, 'down')}
                  disabled={index === certificationsList.length - 1}
                  className="p-2 sm:p-1.5 min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#172033] disabled:opacity-30 cursor-pointer"
                >
                  <MoveDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCertification(index)}
                  className="p-2 sm:p-1.5 min-h-[38px] min-w-[38px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Administradores Autorizados (Multi-Admin RLS) */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]" id="admin-management-section">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="font-display text-sm font-bold text-[#172033] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>5. Administradores autorizados</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Controle de contas com permissão de acesso e edição protegidas por RLS no Supabase.
            </p>
          </div>
          <AdminStatusBadge
            variant="complete"
            label={`${authorizedAdmins.length} ${authorizedAdmins.length === 1 ? 'conta ativa' : 'contas ativas'}`}
          />
        </div>

        {/* Security Info Card */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 text-[#172033] font-semibold">
            <Lock className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Proteção anti-bloqueio</span>
          </div>
          <p className="text-slate-600 text-[11px] leading-relaxed">
            Os e-mails listados possuem permissão de escrita via <code className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-1 py-0.5 rounded font-mono">is_authorized_admin()</code>. O banco impede a remoção do último administrador restante.
          </p>
        </div>

        {/* Action feedback */}
        {adminActionMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{adminActionMessage}</span>
          </div>
        )}

        {adminActionError && (
          <AdminErrorState
            message={adminActionError}
            onDismiss={() => setAdminActionError(null)}
          />
        )}

        {/* Add new admin form */}
        <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 space-y-3">
          <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
            Autorizar novo e-mail de administrador
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              value={newAdminEmail}
              onChange={(e) => setNewAdminEmail(e.target.value)}
              placeholder="novo.admin@exemplo.com"
              className="flex-1 bg-white border border-slate-200 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] placeholder:text-slate-400 focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={handleAddAuthorizedAdmin}
              disabled={adminActionLoading || !newAdminEmail.trim()}
              className="inline-flex w-full sm:w-auto min-h-[44px] sm:min-h-0 items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{adminActionLoading ? 'Processando...' : 'Adicionar'}</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            O usuário também precisa ter conta criada no Supabase Auth com o mesmo e-mail.
          </p>
        </div>

        {/* List of current authorized admins */}
        <div className="space-y-2">
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Contas autorizadas
          </div>
          {authorizedAdmins.map((adm) => {
            const isCurrentUser = authUser?.email?.toLowerCase().trim() === adm.email.toLowerCase().trim();
            const isOnlyAdmin = authorizedAdmins.length <= 1;

            return (
              <div
                key={adm.email}
                className="bg-slate-50/60 border border-slate-200 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="flex min-w-0 flex-1 items-start sm:items-center gap-3 w-full">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[#172033] break-all">{adm.email}</span>
                      {isCurrentUser && <AdminStatusBadge variant="info" label="Sua sessão" />}
                    </div>
                    <span className="text-[11px] text-slate-500 block break-words">
                      Autorizado em {new Date(adm.added_at).toLocaleDateString('pt-BR')} {adm.added_by ? `· Por ${adm.added_by}` : ''}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveAuthorizedAdmin(adm.email)}
                  disabled={adminActionLoading || isOnlyAdmin}
                  title={isOnlyAdmin ? 'Não é possível remover o único administrador restante' : 'Remover autorização'}
                  className="inline-flex w-full sm:w-auto min-h-[40px] sm:min-h-0 items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 border border-rose-200 disabled:opacity-35 disabled:cursor-not-allowed text-rose-700 text-xs font-medium transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remover</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Media Picker Modal for Avatar Selection */}
      <MediaPicker
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        selectedAssetId={avatarMediaId || undefined}
        onSelect={(asset: MediaAsset) => {
          setAvatarMediaId(asset.id);
          setAvatarUrl(asset.public_url);
          setIsMediaPickerOpen(false);
        }}
      />

      {/* Confirm Admin Removal Dialog */}
      <AdminConfirmDialog
        open={Boolean(adminToRemoveEmail)}
        title="Remover administrador autorizado?"
        description={
          <>
            A conta <strong className="text-[#172033]">{adminToRemoveEmail}</strong> perderá permissão de acesso e edição no painel administrativo.
          </>
        }
        confirmLabel="Remover acesso"
        loading={adminActionLoading}
        onConfirm={confirmRemoveAuthorizedAdmin}
        onCancel={() => setAdminToRemoveEmail(null)}
      />
    </form>
  );
};
