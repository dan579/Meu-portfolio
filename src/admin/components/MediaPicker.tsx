import React, { useState, useEffect, useRef, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase.ts';
import { MediaAsset } from '../../content/types.ts';
import {
  UploadCloud,
  Image as ImageIcon,
  Search,
  Check,
  Trash2,
  X,
  AlertCircle,
  Loader2,
  FileImage,
  RefreshCw,
  Eye,
  Info,
} from 'lucide-react';
import { AdminConfirmDialog } from './AdminConfirmDialog.tsx';

interface MediaPickerProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSelect?: (asset: MediaAsset) => void;
  selectedAssetId?: string;
  isModal?: boolean;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];

export const MediaPicker: React.FC<MediaPickerProps> = ({
  isOpen = true,
  onClose,
  onSelect,
  selectedAssetId,
  isModal = true,
}) => {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);
  const [assetToDelete, setAssetToDelete] = useState<MediaAsset | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form metadata for upload
  const [altPt, setAltPt] = useState('');
  const [altEn, setAltEn] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch media assets
  const fetchAssets = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('media_assets')
        .select('*')
        .order('uploaded_at', { ascending: false });

      if (error) throw error;
      setAssets(data || []);
    } catch (err: any) {
      console.error('Error loading media assets:', err);
      setErrorMessage(err.message || 'Erro ao carregar banco de mídia.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchAssets();
    }
  }, [isOpen, fetchAssets]);

  // Handle file validation and upload
  const processUpload = async (file: File) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    // 1. Validate file type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setErrorMessage(
        `Tipo de arquivo não suportado (${file.type || 'desconhecido'}). Envie imagens em JPEG, PNG, WEBP, GIF ou SVG.`
      );
      return;
    }

    // 2. Validate file size
    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      setErrorMessage(
        `O arquivo selecionado possui ${sizeMB} MB e excede o limite máximo permitido de 5.0 MB.`
      );
      return;
    }

    if (!isSupabaseConfigured) {
      setErrorMessage('Supabase não configurado. Configure as variáveis de ambiente para fazer upload.');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(20);

      // Generate sanitized unique storage path
      const fileExt = file.name.split('.').pop()?.toLowerCase() || 'png';
      const cleanBaseName = file.name
        .replace(/\.[^/.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-');
      const uniqueFileName = `${Date.now()}-${cleanBaseName}.${fileExt}`;
      const storagePath = `uploads/${uniqueFileName}`;

      setUploadProgress(45);

      // Upload file to 'media' bucket
      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw new Error(`Falha no upload do storage: ${uploadError.message}`);
      }

      setUploadProgress(75);

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from('media')
        .getPublicUrl(storagePath);

      const publicUrl = publicUrlData.publicUrl;

      // Insert record into media_assets table
      const newAssetPayload = {
        storage_path: storagePath,
        public_url: publicUrl,
        file_name: file.name,
        mime_type: file.type,
        size_bytes: file.size,
        alt_text_pt: altPt.trim() || file.name,
        alt_text_en: altEn.trim() || file.name,
      };

      const { data: insertedData, error: dbError } = await supabase
        .from('media_assets')
        .insert(newAssetPayload)
        .select()
        .single();

      if (dbError) {
        throw new Error(`Erro ao registrar metadados: ${dbError.message}`);
      }

      setUploadProgress(100);
      setSuccessMessage(`Upload de "${file.name}" concluído com sucesso!`);
      setAltPt('');
      setAltEn('');

      // Refresh asset list and automatically select newly uploaded image
      await fetchAssets();

      if (onSelect && insertedData) {
        onSelect(insertedData);
      }
    } catch (err: any) {
      console.error('Upload error:', err);
      setErrorMessage(err.message || 'Erro durante o envio da imagem.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUpload(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUpload(e.dataTransfer.files[0]);
    }
  };

  // Delete media asset
  const handleDeleteAsset = async () => {
    if (!assetToDelete) return;
    setIsDeleting(true);
    setErrorMessage(null);

    try {
      // 1. Delete storage object
      const { error: storageErr } = await supabase.storage
        .from('media')
        .remove([assetToDelete.storage_path]);

      if (storageErr) {
        console.warn('Aviso: Não foi possível remover do storage:', storageErr);
      }

      // 2. Delete database record
      const { error: dbErr } = await supabase
        .from('media_assets')
        .delete()
        .eq('id', assetToDelete.id);

      if (dbErr) {
        if (dbErr.code === '23503') {
          throw new Error('Esta imagem não pode ser excluída pois está associada à galeria de um projeto ativo.');
        }
        throw dbErr;
      }

      setSuccessMessage(`Asset "${assetToDelete.file_name}" excluído.`);
      setAssetToDelete(null);
      await fetchAssets();
    } catch (err: any) {
      console.error('Delete error:', err);
      setErrorMessage(err.message || 'Erro ao excluir asset.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter assets
  const filteredAssets = assets.filter((asset) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      asset.file_name.toLowerCase().includes(query) ||
      (asset.alt_text_pt && asset.alt_text_pt.toLowerCase().includes(query)) ||
      (asset.alt_text_en && asset.alt_text_en.toLowerCase().includes(query))
    );
  });

  const formatBytes = (bytes?: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (isModal && !isOpen) return null;

  const content = (
    <div className="flex flex-col h-full space-y-5">
      {/* Messages */}
      {errorMessage && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-xl text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <div className="min-w-0 flex-1 break-words font-medium">{errorMessage}</div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Fechar erro"
            className="shrink-0 p-1 -m-1 text-rose-500 hover:text-rose-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs flex items-start sm:items-center justify-between gap-2">
          <div className="flex min-w-0 items-start sm:items-center gap-2 font-medium">
            <Check className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0 text-emerald-600" />
            <span className="min-w-0 break-words">{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            aria-label="Fechar aviso"
            className="shrink-0 p-1 -m-1 text-emerald-600 hover:text-emerald-900 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Upload Zone & Metadata */}
      <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-start sm:items-center justify-between gap-2">
          <span className="min-w-0 text-xs font-semibold text-[#172033] flex items-start sm:items-center gap-2 break-words">
            <UploadCloud className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0 text-[#2563EB]" />
            <span>Enviar nova imagem (máx. 5 MB · JPEG, PNG, WEBP, GIF, SVG)</span>
          </span>
          <button
            type="button"
            onClick={fetchAssets}
            className="shrink-0 text-xs font-medium text-slate-600 hover:text-[#2563EB] flex items-center gap-1.5 transition-colors cursor-pointer min-h-[32px] sm:min-h-0"
            title="Recarregar galeria"
          >
            <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${loading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
        </div>

        {/* Drag & Drop Box */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-4 sm:p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-[#2563EB] bg-blue-50/70'
              : 'border-slate-300 hover:border-[#2563EB]/60 bg-white'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
            className="hidden"
            onChange={handleFileChange}
            disabled={uploading}
          />

          {uploading ? (
            <div className="space-y-3 w-full max-w-xs">
              <Loader2 className="w-7 h-7 text-[#2563EB] animate-spin mx-auto" />
              <div className="space-y-1.5">
                <span className="text-xs text-[#172033] font-medium block">
                  Enviando arquivo para o Supabase Storage...
                </span>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-[#2563EB] h-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center mx-auto">
                <FileImage className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-[#172033]">
                Arraste uma imagem aqui ou clique para selecionar
              </p>
              <p className="text-[11px] text-slate-500">
                Formatos aceitos: JPG, PNG, WEBP, GIF ou SVG (limite de 5 MB)
              </p>
            </div>
          )}
        </div>

        {/* Optional Alt Texts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
          <input
            type="text"
            placeholder="Texto alternativo acessível (PT)..."
            value={altPt}
            onChange={(e) => setAltPt(e.target.value)}
            disabled={uploading}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
          />
          <input
            type="text"
            placeholder="Accessible alt text (EN)..."
            value={altEn}
            onChange={(e) => setAltEn(e.target.value)}
            disabled={uploading}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-base sm:text-xs text-[#172033] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
          />
        </div>
      </div>

      {/* Library Filter & Count */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome ou descrição..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-base sm:text-xs text-[#172033] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
          />
        </div>

        <div className="text-xs font-medium text-slate-500 self-end sm:self-center">
          {filteredAssets.length} {filteredAssets.length === 1 ? 'arquivo disponível' : 'arquivos disponíveis'}
        </div>
      </div>

      {/* Assets Grid */}
      <div className={`flex-1 overflow-y-auto min-h-[260px] ${isModal ? 'max-h-[420px]' : ''} pr-1`}>
        {loading ? (
          <div className="h-48 flex flex-col items-center justify-center text-slate-500 space-y-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#2563EB]" />
            <span className="text-xs font-medium">Carregando biblioteca de mídia...</span>
          </div>
        ) : filteredAssets.length === 0 ? (
          <div className="h-48 border border-dashed border-slate-300 rounded-2xl bg-slate-50/70 flex flex-col items-center justify-center text-slate-500 text-center p-6 space-y-1.5">
            <ImageIcon className="w-8 h-8 text-slate-400" />
            <span className="text-xs font-semibold text-[#172033]">
              {searchQuery ? 'Nenhum arquivo encontrado para a busca' : 'Nenhuma imagem enviada ainda'}
            </span>
            <p className="text-[11px] text-slate-500 max-w-xs">
              Faça upload de capturas de tela, diagramas de arquitetura ou imagens de projetos.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-3.5">
            {filteredAssets.map((asset) => {
              const isSelected = selectedAssetId === asset.id;

              return (
                <div
                  key={asset.id}
                  className={`group relative bg-white border rounded-xl overflow-hidden flex flex-col justify-between transition-all min-w-0 ${
                    isSelected
                      ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20'
                      : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  {/* Thumbnail */}
                  <div
                    className="relative aspect-video bg-slate-100 overflow-hidden cursor-pointer flex items-center justify-center"
                    onClick={() => onSelect && onSelect(asset)}
                  >
                    <img
                      src={asset.public_url}
                      alt={asset.alt_text_pt || asset.file_name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {isSelected && (
                      <div className="absolute top-2 right-2 bg-[#2563EB] text-white p-1 rounded-full shadow-md">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}

                    {/* Desktop hover overlay */}
                    <div className="hidden sm:flex absolute inset-0 bg-[#0F172A]/45 opacity-0 group-hover:opacity-100 transition-opacity items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewAsset(asset);
                        }}
                        className="bg-white hover:bg-slate-100 text-[#172033] p-1.5 rounded-lg shadow-sm cursor-pointer"
                        title="Visualizar detalhes"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAssetToDelete(asset);
                        }}
                        className="bg-rose-600 hover:bg-rose-700 text-white p-1.5 rounded-lg shadow-sm cursor-pointer"
                        title="Excluir arquivo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Info Footer */}
                  <div className="p-2.5 space-y-1.5 bg-white border-t border-slate-100 min-w-0">
                    <p className="text-[11px] font-semibold text-[#172033] truncate" title={asset.file_name}>
                      {asset.file_name}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono gap-2">
                      <span className="truncate">{formatBytes(asset.size_bytes)}</span>
                      <span className="shrink-0">{asset.mime_type.replace('image/', '')}</span>
                    </div>

                    {/* Touch-friendly actions on mobile (where hover overlay is unavailable) */}
                    <div className="flex sm:hidden items-center gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewAsset(asset);
                        }}
                        className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-[#172033] hover:bg-slate-50 cursor-pointer"
                        title="Visualizar detalhes"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>Visualizar</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAssetToDelete(asset);
                        }}
                        className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                        aria-label={`Excluir ${asset.file_name}`}
                        title="Excluir arquivo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {onSelect && (
                      <button
                        type="button"
                        onClick={() => onSelect(asset)}
                        className={`w-full mt-1 min-h-[40px] sm:min-h-0 text-[11px] font-semibold py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-slate-100 hover:bg-blue-50 text-[#172033] hover:text-[#2563EB]'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Selecionado</span>
                          </>
                        ) : (
                          <span>Escolher imagem</span>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AdminConfirmDialog
        open={Boolean(assetToDelete)}
        title="Excluir arquivo de mídia?"
        description={
          assetToDelete ? (
            <div className="space-y-2">
              <p>Esta ação removerá o arquivo do Storage e do banco de dados.</p>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <span className="font-semibold text-[#172033] block truncate">{assetToDelete.file_name}</span>
                <span className="text-slate-500 font-mono text-[11px] block truncate">{assetToDelete.storage_path}</span>
              </div>
            </div>
          ) : null
        }
        confirmLabel="Confirmar exclusão"
        loading={isDeleting}
        onConfirm={handleDeleteAsset}
        onCancel={() => setAssetToDelete(null)}
      />

      {/* Asset Preview Modal */}
      {previewAsset && (
        <div
          className="fixed inset-0 z-[70] bg-[#0F172A]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setPreviewAsset(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90dvh] sm:max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-200 bg-slate-50 shrink-0">
              <div className="min-w-0 flex-1 pr-2">
                <h3 className="text-sm font-bold text-[#172033] truncate">{previewAsset.file_name}</h3>
                <span className="text-[11px] text-slate-500 font-mono block truncate">{formatBytes(previewAsset.size_bytes)} · {previewAsset.mime_type}</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                aria-label="Fechar prévia"
                className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 shrink-0 items-center justify-center text-slate-500 hover:text-[#172033] p-1.5 rounded-lg hover:bg-slate-200/70 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 sm:p-4 bg-slate-100 flex items-center justify-center overflow-auto flex-1 min-h-0 max-h-[60vh]">
              <img
                src={previewAsset.public_url}
                alt={previewAsset.alt_text_pt || previewAsset.file_name}
                referrerPolicy="no-referrer"
                className="max-h-[55vh] max-w-full object-contain rounded-lg border border-slate-200 bg-white shadow-sm"
              />
            </div>

            <div className="p-3.5 sm:p-4 bg-white border-t border-slate-200 space-y-2 text-xs shrink-0">
              <div className="flex items-center gap-1.5 text-[#2563EB] font-semibold text-[11px]">
                <Info className="w-3.5 h-3.5" />
                <span>URL Pública</span>
              </div>
              <input
                type="text"
                readOnly
                value={previewAsset.public_url}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-mono text-base sm:text-[11px] text-slate-700 select-all"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (!isModal) {
    return content;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90dvh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-sm font-bold text-[#172033] truncate">Biblioteca de Mídia</h3>
              <p className="text-[11px] text-slate-500 truncate">Selecione uma imagem existente ou faça upload direto</p>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar biblioteca de mídia"
              className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 shrink-0 items-center justify-center text-slate-500 hover:text-[#172033] p-1.5 rounded-lg hover:bg-slate-200/70 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0">{content}</div>
      </div>
    </div>
  );
};
