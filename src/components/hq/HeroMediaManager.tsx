import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

const MAX_VIDEO_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_VIDEO_LONG_EDGE = 1920; // 1080p
const MAX_VIDEO_SHORT_EDGE = 1080;
const SERVER_ADMIN_TOKEN_STORAGE_KEY = 'setmio_hero_server_admin_token_v1';

export interface HeroMediaFileItem {
  path: string;
  name: string;
  publicUrl: string;
  sizeBytes: number;
  mimeType: string;
  kind: 'video' | 'image';
  createdAt: string | null;
  updatedAt: string | null;
  isActive: boolean;
}

export interface HeroSiteContentRowItem {
  id?: string | number;
  key: string;
  value: string;
  mediaUrl: string;
  updatedAt: string | null;
  isActive: boolean;
}

interface HeroMediaInventoryResponse {
  configured: boolean;
  authMode?: 'supabase' | 'server_passcode';
  activeVideoUrl: string;
  activeImageUrl: string;
  updatedAt: string | null;
  files: HeroMediaFileItem[];
  siteContentRows: HeroSiteContentRowItem[];
  deletedFiles?: number;
  deletedRows?: number;
  error?: string;
  requiresServerPasscode?: boolean;
}

interface HeroMediaManagerProps {
  fallbackPosterUrl: string;
  onDraftVideoUrlChange?: (nextUrl: string) => void;
  onDraftImageUrlChange?: (nextUrl: string) => void;
  onNotify?: (title: string, description: string, type?: 'success' | 'info' | 'warning') => void;
}

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatDate(iso: string | null): string {
  if (!iso) return 'Sin fecha';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return 'Sin fecha';
  return parsed.toLocaleString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function sanitizeLocalFileName(raw: string, fallbackExt: string): string {
  const base = raw.split(/[/\\]/).pop() || `hero.${fallbackExt}`;
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || `hero.${fallbackExt}`;
}

async function readVideoDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;

    const cleanup = () => {
      video.onloadedmetadata = null;
      video.onerror = null;
      URL.revokeObjectURL(objectUrl);
    };

    video.onloadedmetadata = () => {
      const width = video.videoWidth || 0;
      const height = video.videoHeight || 0;
      cleanup();
      if (!width || !height) {
        reject(new Error('No se pudieron leer las dimensiones del vídeo. Usa MP4 (H.264) o WebM.'));
        return;
      }
      resolve({ width, height });
    };

    video.onerror = () => {
      cleanup();
      reject(new Error('El navegador no pudo leer los metadatos del vídeo. Usa MP4 o WebM válido.'));
    };

    video.src = objectUrl;
  });
}

async function getStoredAuthToken(): Promise<{
  token: string;
  mode: 'supabase' | 'server_passcode' | 'none';
}> {
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;
    if (accessToken) {
      return { token: accessToken, mode: 'supabase' };
    }
  }
  if (typeof window !== 'undefined') {
    const serverToken = window.sessionStorage.getItem(SERVER_ADMIN_TOKEN_STORAGE_KEY) || '';
    if (serverToken) {
      return { token: serverToken, mode: 'server_passcode' };
    }
  }
  return { token: '', mode: 'none' };
}

export const HeroMediaManager: React.FC<HeroMediaManagerProps> = ({
  fallbackPosterUrl,
  onDraftVideoUrlChange,
  onDraftImageUrlChange,
  onNotify,
}) => {
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<
    null | 'upload_video' | 'upload_image' | 'cleanup' | 'activate' | 'delete' | 'auth'
  >(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [authRequired, setAuthRequired] = useState(false);
  const [requiresServerPasscode, setRequiresServerPasscode] = useState(false);
  const [authTab, setAuthTab] = useState<'supabase' | 'passcode'>('supabase');
  const [authEmail, setAuthEmail] = useState('contactomafsports@gmail.com');
  const [authPassword, setAuthPassword] = useState('');
  const [serverPasscode, setServerPasscode] = useState('');
  const [authMode, setAuthMode] = useState<'supabase' | 'server_passcode' | 'none'>('none');

  const [activeVideoUrl, setActiveVideoUrl] = useState('');
  const [activeImageUrl, setActiveImageUrl] = useState('');
  const [files, setFiles] = useState<HeroMediaFileItem[]>([]);
  const [siteContentRows, setSiteContentRows] = useState<HeroSiteContentRowItem[]>([]);
  const [manualVideoInput, setManualVideoInput] = useState('');

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { token, mode } = await getStoredAuthToken();
      if (!token) {
        setAuthMode('none');
        setAuthRequired(true);
        // Leer estado público actual (solo lectura) para mostrar URL activa si existe
        const pubRes = await fetch('/api/hero-media', { cache: 'no-store' });
        if (pubRes.ok) {
          const pubData = (await pubRes.json()) as { videoUrl?: string; imageUrl?: string };
          setActiveVideoUrl(pubData.videoUrl || '');
          setActiveImageUrl(pubData.imageUrl || '');
          setManualVideoInput(pubData.videoUrl || '');
        }
        setLoading(false);
        return;
      }

      const res = await fetch('/api/hero-media?includeFiles=1', {
        cache: 'no-store',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = (await res.json()) as HeroMediaInventoryResponse;

      if (res.status === 401 || res.status === 403) {
        if (mode === 'server_passcode' && typeof window !== 'undefined') {
          window.sessionStorage.removeItem(SERVER_ADMIN_TOKEN_STORAGE_KEY);
        }
        setAuthRequired(true);
        setRequiresServerPasscode(Boolean(data.requiresServerPasscode));
        setAuthMode('none');
        setErrorMsg(data.error || 'Sesión requerida para gestionar medios del Hero.');
        setLoading(false);
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || 'No se pudo cargar el inventario de medios del Hero.');
      }

      setAuthRequired(false);
      setAuthMode(data.authMode || mode);
      setActiveVideoUrl(data.activeVideoUrl || '');
      setActiveImageUrl(data.activeImageUrl || '');
      setManualVideoInput(data.activeVideoUrl || '');
      setFiles(Array.isArray(data.files) ? data.files : []);
      setSiteContentRows(Array.isArray(data.siteContentRows) ? data.siteContentRows : []);
      onDraftVideoUrlChange?.(data.activeVideoUrl || '');
      if (data.activeImageUrl) {
        onDraftImageUrlChange?.(data.activeImageUrl);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error cargando medios del Hero.');
    } finally {
      setLoading(false);
    }
  }, [onDraftImageUrlChange, onDraftVideoUrlChange]);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !isSupabaseConfigured) {
      setErrorMsg('Supabase no está configurado en las variables públicas del navegador.');
      return;
    }
    setBusyAction('auth');
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: authEmail.trim(),
        password: authPassword,
      });
      if (error) throw error;
      setAuthPassword('');
      setSuccessMsg('Sesión de Supabase Auth verificada.');
      await loadInventory();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo iniciar sesión en Supabase Auth.');
    } finally {
      setBusyAction(null);
    }
  };

  const handlePasscodeUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction('auth');
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await fetch('/api/hero-media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'unlock_admin',
          passcode: serverPasscode,
        }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'No se pudo validar la clave de administrador.');
      }
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(SERVER_ADMIN_TOKEN_STORAGE_KEY, data.token);
      }
      setServerPasscode('');
      setSuccessMsg('Acceso por ruta segura del servidor activado.');
      await loadInventory();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error validando clave de servidor.');
    } finally {
      setBusyAction(null);
    }
  };

  const callAdminAction = async (payload: Record<string, unknown>) => {
    const { token } = await getStoredAuthToken();
    if (!token) {
      setAuthRequired(true);
      throw new Error('Inicia sesión para realizar cambios en los medios del Hero.');
    }

    const res = await fetch('/api/hero-media', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as HeroMediaInventoryResponse;
    if (!res.ok) {
      throw new Error(data.error || 'Error en la operación de medios del Hero.');
    }
    return data;
  };

  const handleUploadMedia = async (file: File, kind: 'video' | 'image') => {
    setErrorMsg('');
    setSuccessMsg('');

    const maxBytes = kind === 'video' ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      const msg = `El archivo "${file.name}" pesa ${formatFileSize(file.size)} y supera el límite máximo permitido de 15 MB.`;
      setErrorMsg(msg);
      onNotify?.('Archivo demasiado pesado (límite 15 MB)', msg, 'warning');
      return;
    }

    setBusyAction(kind === 'video' ? 'upload_video' : 'upload_image');

    try {
      let width = 0;
      let height = 0;

      if (kind === 'video') {
        if (!/^video\/(mp4|webm|quicktime)$/i.test(file.type) && !/\.(mp4|webm|mov)$/i.test(file.name)) {
          throw new Error('Formato de vídeo no admitido. Sube un archivo MP4 o WebM.');
        }
        const dims = await readVideoDimensions(file);
        width = dims.width;
        height = dims.height;
        const longEdge = Math.max(width, height);
        const shortEdge = Math.min(width, height);
        if (longEdge > MAX_VIDEO_LONG_EDGE || shortEdge > MAX_VIDEO_SHORT_EDGE) {
          throw new Error(
            `La resolución del vídeo (${width}×${height}) supera el máximo permitido de 1080p (1920×1080).`
          );
        }
      } else if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) {
        throw new Error('Formato de imagen no admitido. Usa JPG, PNG o WebP.');
      }

      const { token, mode } = await getStoredAuthToken();
      if (!token) {
        setAuthRequired(true);
        throw new Error('Debes iniciar sesión antes de subir archivos al bucket media.');
      }

      let publicUrl = '';

      if (mode === 'supabase' && supabase) {
        const ext = kind === 'video' ? 'mp4' : 'jpg';
        const storagePath = `hero/${Date.now()}-${sanitizeLocalFileName(file.name, ext)}`;
        const { error: uploadErr } = await supabase.storage
          .from('media')
          .upload(storagePath, file, {
            contentType: file.type || (kind === 'video' ? 'video/mp4' : 'image/jpeg'),
            upsert: false,
          });
        if (uploadErr) {
          throw new Error(`No se pudo subir al bucket media: ${uploadErr.message}`);
        }
        const { data: pubUrlData } = supabase.storage.from('media').getPublicUrl(storagePath);
        publicUrl = pubUrlData.publicUrl;
      } else {
        const signedRes = await fetch('/api/hero-media', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            action: 'create_upload_url',
            kind,
            fileName: file.name,
            contentType: file.type || (kind === 'video' ? 'video/mp4' : 'image/jpeg'),
            fileSize: file.size,
            width,
            height,
          }),
        });
        const signedData = (await signedRes.json()) as {
          path?: string;
          token?: string;
          signedUrl?: string;
          publicUrl?: string;
          error?: string;
        };

        if (!signedRes.ok || !signedData.signedUrl || !signedData.publicUrl || !signedData.path || !signedData.token) {
          throw new Error(signedData.error || 'No se pudo preparar la subida al bucket media.');
        }

        if (supabase) {
          const { error: signedUploadErr } = await supabase.storage
            .from('media')
            .uploadToSignedUrl(signedData.path, signedData.token, file, {
              contentType: file.type || (kind === 'video' ? 'video/mp4' : 'image/jpeg'),
            });
          if (signedUploadErr) {
            throw new Error(`Error subiendo archivo a Storage: ${signedUploadErr.message}`);
          }
        } else {
          const formData = new FormData();
          formData.append('cacheControl', '3600');
          formData.append('', file);
          const putRes = await fetch(signedData.signedUrl, {
            method: 'PUT',
            headers: { 'x-upsert': 'false' },
            body: formData,
          });
          if (!putRes.ok) {
            throw new Error('Error subiendo archivo al bucket media de Supabase Storage.');
          }
        }

        publicUrl = signedData.publicUrl;
      }

      const key = kind === 'video' ? 'video_url' : 'image_url';
      const updated = await callAdminAction({
        action: 'activate',
        key,
        url: publicUrl,
      });

      setActiveVideoUrl(updated.activeVideoUrl || '');
      setActiveImageUrl(updated.activeImageUrl || '');
      setManualVideoInput(updated.activeVideoUrl || '');
      setFiles(updated.files || []);
      setSiteContentRows(updated.siteContentRows || []);
      onDraftVideoUrlChange?.(updated.activeVideoUrl || '');
      if (updated.activeImageUrl) {
        onDraftImageUrlChange?.(updated.activeImageUrl);
      }

      const okText =
        kind === 'video'
          ? `Vídeo "${file.name}" (${formatFileSize(file.size)}, ${width}×${height}) subido a Storage y guardado en site_content.`
          : `Imagen "${file.name}" (${formatFileSize(file.size)}) subida a Storage y guardada en site_content.`;
      setSuccessMsg(okText);
      onNotify?.('Hero actualizado en Supabase', okText, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo subir el archivo.';
      setErrorMsg(msg);
      onNotify?.('Error en subida de Hero', msg, 'warning');
    } finally {
      setBusyAction(null);
    }
  };

  const handleActivateUrl = async (key: 'video_url' | 'image_url', url: string) => {
    setBusyAction('activate');
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const updated = await callAdminAction({
        action: 'activate',
        key,
        url: url.trim(),
      });
      setActiveVideoUrl(updated.activeVideoUrl || '');
      setActiveImageUrl(updated.activeImageUrl || '');
      setManualVideoInput(updated.activeVideoUrl || '');
      setFiles(updated.files || []);
      setSiteContentRows(updated.siteContentRows || []);
      onDraftVideoUrlChange?.(updated.activeVideoUrl || '');
      if (key === 'image_url') {
        onDraftImageUrlChange?.(updated.activeImageUrl || fallbackPosterUrl);
      }
      const msg =
        key === 'video_url' && !url.trim()
          ? 'Vídeo del Hero desactivado. Inicio mostrará solo la imagen póster.'
          : 'Medio del Hero activado en public.site_content.';
      setSuccessMsg(msg);
      onNotify?.('Hero actualizado', msg, 'success');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo activar el medio.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleDeleteSingleFile = async (file: HeroMediaFileItem) => {
    setBusyAction('delete');
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const updated = await callAdminAction({
        action: 'delete_file',
        path: file.path,
      });
      setFiles(updated.files || []);
      setSiteContentRows(updated.siteContentRows || []);
      setSuccessMsg(`Archivo eliminado del bucket media: ${file.name}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo eliminar el archivo.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleCleanupUnused = async () => {
    setBusyAction('cleanup');
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const updated = await callAdminAction({ action: 'cleanup_unused' });
      setFiles(updated.files || []);
      setSiteContentRows(updated.siteContentRows || []);
      const deletedFilesCount = updated.deletedFiles || 0;
      const deletedRowsCount = updated.deletedRows || 0;
      const msg = `Limpieza completada: ${deletedFilesCount} archivo(s) del bucket media y ${deletedRowsCount} fila(s) obsoleta(s) de site_content eliminados.`;
      setSuccessMsg(msg);
      onNotify?.('Medios sin usar eliminados', msg, 'success');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error durante la limpieza de medios.');
    } finally {
      setBusyAction(null);
    }
  };

  const unusedFilesCount = files.filter((f) => !f.isActive).length;
  const unusedRowsCount = siteContentRows.filter((r) => !r.isActive).length;
  const totalUnusedCount = unusedFilesCount + unusedRowsCount;
  const effectivePoster = activeImageUrl || fallbackPosterUrl || '/media/hero.jpg';

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#0B1A2D] dark:text-white">
            <Film className="w-4 h-4 text-[#8B5CF6]" />
            <span>Gestor de Medios del Hero (Supabase Storage &amp; site_content)</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Solo para el Hero de Inicio. Bucket <code className="font-mono">media</code> y fila{' '}
            <code className="font-mono">page=&apos;inicio&apos;, section=&apos;hero&apos;, key=&apos;video_url&apos;</code>. Vídeo máx. 1080p y 15 MB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {authMode !== 'none' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#B7F229]/25 text-[#0B1A2D] dark:text-[#B7F229] text-[11px] font-bold border border-[#B7F229]/50">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{authMode === 'supabase' ? 'Sesión Supabase Auth' : 'Ruta servidor service_role'}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => void loadInventory()}
            disabled={loading || busyAction !== null}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-[11px] font-semibold text-[#0B1A2D] dark:text-white hover:border-[#0B1A2D] dark:hover:border-[#B7F229] cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Vista previa del Hero actual (sin usar localStorage para vídeo) */}
      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-4 items-center p-3.5 rounded-2xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D]">
        <div className="aspect-video rounded-xl overflow-hidden bg-[#0B1A2D] border border-slate-200 dark:border-[#1A314D] relative">
          {activeVideoUrl ? (
            <video
              key={activeVideoUrl}
              src={activeVideoUrl}
              poster={effectivePoster}
              muted
              loop
              playsInline
              autoPlay
              className="w-full h-full object-cover"
            />
          ) : (
            <img src={effectivePoster} alt="Póster activo del Hero" className="w-full h-full object-cover" />
          )}
          <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-[#0B1A2D]/85 text-[10px] font-bold text-white">
            {activeVideoUrl ? 'Vídeo activo (muted)' : 'Solo póster activo'}
          </span>
        </div>

        <div className="space-y-2.5 min-w-0">
          <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
            Estado en <code className="font-mono">public.site_content</code>
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 break-all font-mono bg-slate-50 dark:bg-[#071220] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#1A314D]">
            video_url: {activeVideoUrl || '(vacío — Inicio muestra la imagen póster)'}
          </div>

          {!authRequired && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#B7F229] hover:bg-[#a6e61f] text-[#0B1A2D] text-xs font-extrabold cursor-pointer transition">
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {busyAction === 'upload_video' ? 'Subiendo vídeo...' : 'Subir vídeo (máx. 1080p / 15 MB)'}
                </span>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  disabled={busyAction !== null}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadMedia(f, 'video');
                    e.target.value = '';
                  }}
                  className="sr-only"
                />
              </label>

              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-[#1A314D] bg-slate-50 dark:bg-[#071220] hover:border-[#0B1A2D] dark:hover:border-[#B7F229] text-[#0B1A2D] dark:text-white text-xs font-bold cursor-pointer transition">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{busyAction === 'upload_image' ? 'Subiendo póster...' : 'Subir imagen póster'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={busyAction !== null}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadMedia(f, 'image');
                    e.target.value = '';
                  }}
                  className="sr-only"
                />
              </label>

              {activeVideoUrl && (
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void handleActivateUrl('video_url', '')}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-[#1A314D] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer disabled:opacity-50"
                >
                  Dejar solo imagen póster
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Panel de autenticación si aún no hay sesión Supabase Auth o clave de servidor */}
      {authRequired && (
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0E2239] border border-amber-300/70 dark:border-amber-500/40 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#0B1A2D] dark:text-white">
              <Lock className="w-4 h-4 text-[#8B5CF6]" />
              <span>Autenticación de Superadministrador requerida para editar medios del Hero</span>
            </div>
            {requiresServerPasscode && (
              <div className="flex items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setAuthTab('supabase')}
                  className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                    authTab === 'supabase'
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Supabase Auth
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('passcode')}
                  className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                    authTab === 'passcode'
                      ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Clave servidor
                </button>
              </div>
            )}
          </div>

          {authTab === 'supabase' ? (
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2.5 items-end">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Email Superadmin (Supabase Auth)
                </label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleSupabaseLogin(e);
                    }
                  }}
                  className="w-full rounded-xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] px-3 py-2 text-xs text-[#0B1A2D] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Contraseña Supabase Auth
                </label>
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void handleSupabaseLogin(e);
                    }
                  }}
                  placeholder="••••••••"
                  className="w-full rounded-xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] px-3 py-2 text-xs text-[#0B1A2D] dark:text-white"
                />
              </div>
              <button
                type="button"
                disabled={busyAction === 'auth' || !authEmail || !authPassword}
                onClick={(e) => void handleSupabaseLogin(e)}
                className="px-4 py-2 rounded-xl bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {busyAction === 'auth' ? 'Verificando...' : 'Conectar sesión'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5 items-end">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Clave de administrador del servidor (SUPERADMIN_PASSCODE)
                </label>
                <div className="relative">
                  <KeyRound className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={serverPasscode}
                    onChange={(e) => setServerPasscode(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handlePasscodeUnlock(e);
                      }
                    }}
                    placeholder="Introduce la clave configurada en Vercel"
                    className="w-full rounded-xl bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] pl-8 pr-3 py-2 text-xs text-[#0B1A2D] dark:text-white"
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={busyAction === 'auth' || !serverPasscode}
                onClick={(e) => void handlePasscodeUnlock(e)}
                className="px-4 py-2 rounded-xl bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {busyAction === 'auth' ? 'Validando...' : 'Desbloquear'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Lista de medios guardados para el Hero + botón de limpieza */}
      {!authRequired && (
        <>
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                Vídeos e imágenes del Hero guardados en Storage (<code className="font-mono">media</code>): {files.length}
              </div>

              <button
                type="button"
                disabled={busyAction !== null || totalUnusedCount === 0}
                onClick={() => void handleCleanupUnused()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-slate-200 dark:disabled:bg-[#132944] text-white disabled:text-slate-400 text-xs font-bold cursor-pointer disabled:cursor-not-allowed transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {busyAction === 'cleanup'
                    ? 'Eliminando...'
                    : `Eliminar medios viejos sin usar (${totalUnusedCount})`}
                </span>
              </button>
            </div>

            {files.length === 0 ? (
              <div className="p-4 rounded-xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-xs text-slate-500 dark:text-slate-400">
                No hay archivos guardados para el Hero todavía en el bucket <code className="font-mono">media</code>.
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-[#1A314D] rounded-xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] overflow-hidden">
                {files.map((file) => (
                  <div
                    key={file.path}
                    className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-10 rounded-lg overflow-hidden bg-[#0B1A2D] border border-slate-200 dark:border-[#1A314D] shrink-0 flex items-center justify-center">
                        {file.kind === 'video' ? (
                          <Film className="w-4 h-4 text-[#B7F229]" />
                        ) : (
                          <img src={file.publicUrl} alt={file.name} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#0B1A2D] dark:text-white truncate max-w-[260px]">
                            {file.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              file.isActive
                                ? 'bg-[#B7F229] text-[#0B1A2D]'
                                : 'bg-slate-200 dark:bg-[#132944] text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {file.isActive ? 'Activo' : 'Sin usar'}
                          </span>
                          <span className="text-[10px] uppercase font-mono text-slate-500 dark:text-slate-400">
                            {file.kind === 'video' ? 'Vídeo' : 'Imagen'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                          <span>Tamaño: {formatFileSize(file.sizeBytes)}</span>
                          <span>Fecha: {formatDate(file.updatedAt || file.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!file.isActive && (
                        <>
                          <button
                            type="button"
                            disabled={busyAction !== null}
                            onClick={() =>
                              void handleActivateUrl(
                                file.kind === 'video' ? 'video_url' : 'image_url',
                                file.publicUrl
                              )
                            }
                            className="px-3 py-1.5 rounded-xl bg-[#0B1A2D] hover:bg-[#142D4B] dark:bg-[#B7F229] dark:hover:bg-[#a6e61f] text-white dark:text-[#0B1A2D] text-[11px] font-bold cursor-pointer disabled:opacity-50"
                          >
                            Usar como activo
                          </button>
                          <button
                            type="button"
                            disabled={busyAction !== null}
                            onClick={() => void handleDeleteSingleFile(file)}
                            aria-label={`Eliminar ${file.name}`}
                            className="p-1.5 rounded-xl border border-slate-200 dark:border-[#1A314D] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pegar URL pública directa si se desea */}
          <div className="pt-1 flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
            <div className="flex-1">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                URL pública directa en <code className="font-mono">site_content (key=&apos;video_url&apos;)</code>
              </label>
              <input
                type="text"
                value={manualVideoInput}
                onChange={(e) => setManualVideoInput(e.target.value)}
                placeholder="https://...supabase.co/storage/v1/object/public/media/hero/..."
                className="w-full rounded-xl bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] px-3 py-2 text-xs font-mono text-[#0B1A2D] dark:text-white"
              />
            </div>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleActivateUrl('video_url', manualVideoInput)}
              className="px-4 py-2 rounded-xl bg-[#0B1A2D] dark:bg-[#B7F229] text-white dark:text-[#0B1A2D] text-xs font-bold cursor-pointer disabled:opacity-50 shrink-0"
            >
              Guardar URL en site_content
            </button>
          </div>
        </>
      )}
    </div>
  );
};
