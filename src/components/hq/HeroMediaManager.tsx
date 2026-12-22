import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { HQ_FORM_LABEL_CLASS, HQ_INPUT_CLASS } from './HqUI';

const SUPERADMIN_EMAIL = 'contactomafsports@gmail.com';
const HERO_BUCKET = 'media';
const HERO_PREFIX = 'hero';
const MAX_VIDEO_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_VIDEO_LONG_EDGE = 1920; // 1080p
const MAX_VIDEO_SHORT_EDGE = 1080;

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
  activeFocalPoint?: string;
  activeImageAlt?: string;
  updatedAt: string | null;
  files: HeroMediaFileItem[];
  siteContentRows: HeroSiteContentRowItem[];
  deletedFiles?: number;
  deletedRows?: number;
  error?: string;
}

interface HeroMediaManagerProps {
  fallbackPosterUrl: string;
  draftFocalPoint?: string;
  draftImageAlt?: string;
  onDraftVideoUrlChange?: (nextUrl: string) => void;
  onDraftImageUrlChange?: (nextUrl: string) => void;
  onDraftFocalPointChange?: (nextFocal: string) => void;
  onDraftImageAltChange?: (nextAlt: string) => void;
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

function normalizeUrlForCompare(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
  } catch {
    return trimmed.split('?')[0].trim();
  }
}

function inferKind(name: string, mimeType: string): 'video' | 'image' {
  const lowerMime = mimeType.toLowerCase();
  if (lowerMime.startsWith('video/')) return 'video';
  if (lowerMime.startsWith('image/')) return 'image';
  return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(name) ? 'video' : 'image';
}

async function safeParseJson<T>(res: Response): Promise<{ ok: boolean; status: number; data: T | null; rawText: string }> {
  const rawText = await res.text();
  try {
    return {
      ok: res.ok,
      status: res.status,
      data: rawText ? (JSON.parse(rawText) as T) : null,
      rawText,
    };
  } catch {
    return { ok: res.ok, status: res.status, data: null, rawText };
  }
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

async function getVerifiedAdminSession(): Promise<{ accessToken: string; email: string }> {
  if (!supabase) {
    throw new Error('Supabase Auth no está configurado en el navegador.');
  }
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(`No se pudo comprobar la sesión de Supabase Auth: ${error.message}`);
  }
  const session = data.session;
  const email = (session?.user?.email || '').trim().toLowerCase();
  if (!session?.access_token || email !== SUPERADMIN_EMAIL) {
    throw new Error('No hay sesión activa de superadministrador (contactomafsports@gmail.com).');
  }
  return { accessToken: session.access_token, email };
}

async function loadInventoryViaAuthenticatedClient(): Promise<HeroMediaInventoryResponse> {
  if (!supabase) {
    throw new Error('Cliente de Supabase no inicializado.');
  }

  const { data: rows, error: rowsErr } = await supabase
    .from('site_content')
    .select('*')
    .eq('page', 'inicio')
    .eq('section', 'hero')
    .order('updated_at', { ascending: false });

  if (rowsErr) {
    throw new Error(`No se pudieron cargar los datos de portada: ${rowsErr.message}`);
  }

  const typedRows = (rows || []) as Array<{
    id?: string | number;
    key: string;
    value?: string | null;
    media_url?: string | null;
    updated_at?: string | null;
  }>;

  const videoRow = typedRows.find((r) => r.key === 'video_url') || null;
  const imageRow = typedRows.find((r) => r.key === 'image_url') || null;
  const focalRow = typedRows.find((r) => r.key === 'focal_point') || null;
  const altRow = typedRows.find((r) => r.key === 'image_alt') || null;
  const activeVideoUrl = String(videoRow?.media_url || videoRow?.value || '').trim();
  const activeImageUrl = String(imageRow?.media_url || imageRow?.value || '').trim();
  const activeFocalPoint = String(focalRow?.value || '').trim() || '50% 50%';
  const activeImageAlt = String(altRow?.value || '').trim();
  const activeVideoNorm = normalizeUrlForCompare(activeVideoUrl);
  const activeImageNorm = normalizeUrlForCompare(activeImageUrl);

  const collected = new Map<string, HeroMediaFileItem>();

  const addFile = (
    fullPath: string,
    item: {
      name: string;
      created_at?: string | null;
      updated_at?: string | null;
      metadata?: Record<string, unknown> | null;
    }
  ) => {
    if (!supabase) return;
    const { data: urlData } = supabase.storage.from(HERO_BUCKET).getPublicUrl(fullPath);
    const publicUrl = urlData.publicUrl;
    const norm = normalizeUrlForCompare(publicUrl);
    const mimeType = String(item.metadata?.mimetype || '');
    const sizeBytes = Number(item.metadata?.size || 0);
    collected.set(fullPath, {
      path: fullPath,
      name: item.name,
      publicUrl,
      sizeBytes: Number.isFinite(sizeBytes) ? sizeBytes : 0,
      mimeType,
      kind: inferKind(item.name, mimeType),
      createdAt: item.created_at || null,
      updatedAt: item.updated_at || item.created_at || null,
      isActive:
        (Boolean(activeVideoNorm) && norm === activeVideoNorm) ||
        (Boolean(activeImageNorm) && norm === activeImageNorm),
    });
  };

  const { data: heroItems, error: listErr } = await supabase.storage
    .from(HERO_BUCKET)
    .list(HERO_PREFIX, { limit: 200, sortBy: { column: 'created_at', order: 'desc' } });

  if (listErr) {
    throw new Error(`No se pudieron listar los archivos de portada: ${listErr.message}`);
  }

  for (const item of heroItems || []) {
    if (!item.name || item.name === '.emptyFolderPlaceholder' || item.id === null) continue;
    addFile(`${HERO_PREFIX}/${item.name}`, item);
  }

  const { data: rootItems } = await supabase.storage
    .from(HERO_BUCKET)
    .list('', { limit: 200, sortBy: { column: 'created_at', order: 'desc' } });

  for (const item of rootItems || []) {
    if (!item.name || item.name === '.emptyFolderPlaceholder' || item.id === null) continue;
    if (item.name.toLowerCase().includes('hero')) {
      addFile(item.name, item);
    }
  }

  const files = Array.from(collected.values()).sort((a, b) => {
    if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
    const tA = Date.parse(a.updatedAt || a.createdAt || '') || 0;
    const tB = Date.parse(b.updatedAt || b.createdAt || '') || 0;
    return tB - tA;
  });

  const siteContentRows: HeroSiteContentRowItem[] = typedRows.map((row) => {
    const isCanonicalVideo = videoRow && (row.id !== undefined ? row.id === videoRow.id : row === videoRow);
    const isCanonicalImage =
      imageRow &&
      Boolean(activeImageUrl) &&
      (row.id !== undefined ? row.id === imageRow.id : row === imageRow);
    const isCanonicalFocal =
      focalRow && (row.id !== undefined ? row.id === focalRow.id : row === focalRow);
    const isCanonicalAlt =
      altRow && (row.id !== undefined ? row.id === altRow.id : row === altRow);
    return {
      id: row.id,
      key: row.key,
      value: String(row.value || ''),
      mediaUrl: String(row.media_url || ''),
      updatedAt: row.updated_at || null,
      isActive: Boolean(isCanonicalVideo || isCanonicalImage || isCanonicalFocal || isCanonicalAlt),
    };
  });

  return {
    configured: true,
    authMode: 'supabase',
    activeVideoUrl,
    activeImageUrl,
    activeFocalPoint,
    activeImageAlt,
    updatedAt: videoRow?.updated_at || imageRow?.updated_at || null,
    files,
    siteContentRows,
  };
}

export const HeroMediaManager: React.FC<HeroMediaManagerProps> = ({
  fallbackPosterUrl,
  draftFocalPoint = '50% 50%',
  draftImageAlt = '',
  onDraftVideoUrlChange,
  onDraftImageUrlChange,
  onDraftFocalPointChange,
  onDraftImageAltChange,
  onNotify,
}) => {
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<
    null | 'upload_video' | 'upload_image' | 'cleanup' | 'activate' | 'delete' | 'meta'
  >(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [activeEmail, setActiveEmail] = useState<string>('');

  const [activeVideoUrl, setActiveVideoUrl] = useState('');
  const [activeImageUrl, setActiveImageUrl] = useState('');
  const [focalInput, setFocalInput] = useState(draftFocalPoint || '50% 50%');
  const [altInput, setAltInput] = useState(draftImageAlt || '');
  const [files, setFiles] = useState<HeroMediaFileItem[]>([]);
  const [siteContentRows, setSiteContentRows] = useState<HeroSiteContentRowItem[]>([]);
  const [manualVideoInput, setManualVideoInput] = useState('');

  const applyInventoryState = useCallback(
    (data: HeroMediaInventoryResponse) => {
      setActiveVideoUrl(data.activeVideoUrl || '');
      setActiveImageUrl(data.activeImageUrl || '');
      setManualVideoInput(data.activeVideoUrl || '');
      if (data.activeFocalPoint) {
        setFocalInput(data.activeFocalPoint);
        onDraftFocalPointChange?.(data.activeFocalPoint);
      }
      if (data.activeImageAlt) {
        setAltInput(data.activeImageAlt);
        onDraftImageAltChange?.(data.activeImageAlt);
      }
      setFiles(Array.isArray(data.files) ? data.files : []);
      setSiteContentRows(Array.isArray(data.siteContentRows) ? data.siteContentRows : []);
      onDraftVideoUrlChange?.(data.activeVideoUrl || '');
      if (data.activeImageUrl) {
        onDraftImageUrlChange?.(data.activeImageUrl);
      }
    },
    [onDraftFocalPointChange, onDraftImageAltChange, onDraftImageUrlChange, onDraftVideoUrlChange]
  );

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { accessToken, email } = await getVerifiedAdminSession();
      setActiveEmail(email);

      const res = await fetch('/api/hero-media?includeFiles=1', {
        cache: 'no-store',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const parsed = await safeParseJson<HeroMediaInventoryResponse>(res);

      if (parsed.ok && parsed.data) {
        applyInventoryState(parsed.data);
        return;
      }

      if (parsed.status === 503 || parsed.status === 404 || !parsed.data) {
        const directInventory = await loadInventoryViaAuthenticatedClient();
        applyInventoryState(directInventory);
        return;
      }

      throw new Error(
        parsed.data?.error || `Error ${parsed.status} al cargar los medios del Hero.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error cargando medios del Hero.');
    } finally {
      setLoading(false);
    }
  }, [applyInventoryState]);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  const upsertSiteContentDirect = async (
    key: 'video_url' | 'image_url' | 'focal_point' | 'image_alt',
    val: string
  ) => {
    if (!supabase) throw new Error('Supabase no configurado.');
    const now = new Date().toISOString();
    const mediaVal = key === 'video_url' || key === 'image_url' ? val : '';
    const { data: existing, error: selErr } = await supabase
      .from('site_content')
      .select('id, key')
      .eq('page', 'inicio')
      .eq('section', 'hero')
      .eq('key', key);

    if (selErr) throw new Error(selErr.message);

    if (existing && existing.length > 0) {
      const row = existing[0] as { id?: string | number };
      const q = supabase
        .from('site_content')
        .update({ value: val, media_url: mediaVal, updated_at: now });
      const { error: updErr } =
        row.id !== undefined && row.id !== null
          ? await q.eq('id', row.id)
          : await q.eq('page', 'inicio').eq('section', 'hero').eq('key', key);
      if (updErr) throw new Error(updErr.message);
    } else {
      const { error: insErr } = await supabase.from('site_content').insert({
        page: 'inicio',
        section: 'hero',
        key,
        value: val,
        media_url: mediaVal,
        updated_at: now,
      });
      if (insErr) throw new Error(insErr.message);
    }
  };

  const callServerOrDirect = async (
    payload: Record<string, unknown>,
    directFallback: () => Promise<HeroMediaInventoryResponse>
  ): Promise<HeroMediaInventoryResponse> => {
    const { accessToken } = await getVerifiedAdminSession();
    const res = await fetch('/api/hero-media', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    });
    const parsed = await safeParseJson<HeroMediaInventoryResponse>(res);
    if (parsed.ok && parsed.data) {
      return parsed.data;
    }
    if (parsed.status === 503 || parsed.status === 404 || !parsed.data) {
      return directFallback();
    }
    throw new Error(parsed.data?.error || `Error ${parsed.status} en la operación del Hero.`);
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
      await getVerifiedAdminSession();
      if (!supabase) {
        throw new Error('El almacenamiento multimedia no está disponible en este entorno.');
      }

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

      const ext = kind === 'video' ? 'mp4' : 'jpg';
      const storagePath = `${HERO_PREFIX}/${Date.now()}-${sanitizeLocalFileName(file.name, ext)}`;
      const { error: uploadErr } = await supabase.storage
        .from(HERO_BUCKET)
        .upload(storagePath, file, {
          contentType: file.type || (kind === 'video' ? 'video/mp4' : 'image/jpeg'),
          upsert: false,
        });

      if (uploadErr) {
        throw new Error(`No se pudo subir el archivo: ${uploadErr.message}`);
      }

      const { data: pubUrlData } = supabase.storage.from(HERO_BUCKET).getPublicUrl(storagePath);
      const publicUrl = pubUrlData.publicUrl;
      const key = kind === 'video' ? 'video_url' : 'image_url';

      const updated = await callServerOrDirect(
        { action: 'activate', key, url: publicUrl },
        async () => {
          await upsertSiteContentDirect(key, publicUrl);
          return loadInventoryViaAuthenticatedClient();
        }
      );

      applyInventoryState(updated);
      const okText =
        kind === 'video'
          ? `Vídeo "${file.name}" (${formatFileSize(file.size)}, ${width}×${height}) guardado como portada.`
          : `Imagen "${file.name}" (${formatFileSize(file.size)}) guardada como portada.`;
      setSuccessMsg(okText);
      onNotify?.('Portada actualizada', okText, 'success');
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
      const cleanUrl = url.trim();
      const updated = await callServerOrDirect(
        { action: 'activate', key, url: cleanUrl },
        async () => {
          await upsertSiteContentDirect(key, cleanUrl);
          return loadInventoryViaAuthenticatedClient();
        }
      );

      applyInventoryState(updated);
      if (key === 'image_url' && !updated.activeImageUrl) {
        onDraftImageUrlChange?.(fallbackPosterUrl);
      }
      const msg =
        key === 'video_url' && !cleanUrl
          ? 'Vídeo de portada desactivado. Inicio mostrará solo la imagen principal.'
          : 'Archivo de portada activado correctamente.';
      setSuccessMsg(msg);
      onNotify?.('Portada actualizada', msg, 'success');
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
      const updated = await callServerOrDirect(
        { action: 'delete_file', path: file.path },
        async () => {
          if (!supabase) throw new Error('Supabase no configurado.');
          const { error: rmErr } = await supabase.storage.from(HERO_BUCKET).remove([file.path]);
          if (rmErr) throw new Error(rmErr.message);
          return loadInventoryViaAuthenticatedClient();
        }
      );
      applyInventoryState(updated);
      setSuccessMsg(`Archivo eliminado de la portada: ${file.name}`);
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
      const updated = await callServerOrDirect(
        { action: 'cleanup_unused' },
        async () => {
          if (!supabase) throw new Error('Supabase no configurado.');
          const current = await loadInventoryViaAuthenticatedClient();
          const unusedPaths = current.files.filter((f) => !f.isActive).map((f) => f.path);
          let deletedFilesCount = 0;
          if (unusedPaths.length > 0) {
            const { error: rmErr } = await supabase.storage.from(HERO_BUCKET).remove(unusedPaths);
            if (rmErr) throw new Error(rmErr.message);
            deletedFilesCount = unusedPaths.length;
          }
          let deletedRowsCount = 0;
          for (const row of current.siteContentRows) {
            if (row.isActive) continue;
            if (row.id !== undefined && row.id !== null) {
              const { error: delErr } = await supabase.from('site_content').delete().eq('id', row.id);
              if (!delErr) deletedRowsCount += 1;
            }
          }
          const next = await loadInventoryViaAuthenticatedClient();
          return { ...next, deletedFiles: deletedFilesCount, deletedRows: deletedRowsCount };
        }
      );

      applyInventoryState(updated);
      const deletedFilesCount = updated.deletedFiles || 0;
      const deletedRowsCount = updated.deletedRows || 0;
      const msg = `Limpieza completada: ${deletedFilesCount} archivo(s) y ${deletedRowsCount} registro(s) antiguo(s) eliminados.`;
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
    <div className="p-4 sm:p-5 rounded-[18px] bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-extrabold text-[#0B1A2D] dark:text-white">
            <Film className="w-4 h-4 text-[#64748B] dark:text-[#B7F229] shrink-0" />
            <span>Archivos multimedia de la portada</span>
          </div>
          <p className="text-[12px] text-[#64748B] dark:text-slate-400">
            Solo para la portada de Inicio. Vídeo máximo 1080p y 15 MB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {activeEmail && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#0E2239] text-[#0B1A2D] dark:text-slate-200 text-[11px] font-bold border border-[#E5E7EB] dark:border-[#1A314D] break-words">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Sesión: {activeEmail}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => void loadInventory()}
            disabled={loading || busyAction !== null}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-xs font-bold text-[#0B1A2D] dark:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] cursor-pointer disabled:opacity-50 transition"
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

      {/* Vista previa del Hero actual */}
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
              style={{ objectPosition: focalInput || '50% 50%' }}
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={effectivePoster}
              alt={altInput || 'Póster activo del Hero'}
              style={{ objectPosition: focalInput || '50% 50%' }}
              className="w-full h-full object-cover"
            />
          )}
          <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-[#0B1A2D]/85 text-[10px] font-bold text-white">
            {activeVideoUrl ? 'Vídeo activo (muted)' : 'Solo póster activo'}
          </span>
        </div>

        <div className="space-y-3 min-w-0">
          <div className="text-[13px] font-bold text-[#0B1A2D] dark:text-white">
            Vídeo activo de portada
          </div>
          <div className="text-[12px] text-[#64748B] dark:text-slate-300 break-words bg-[#F5F7F8] dark:bg-[#071220] px-3 py-2 rounded-[12px] border border-[#E5E7EB] dark:border-[#1A314D]">
            {activeVideoUrl || 'Sin vídeo activo (Inicio muestra la imagen de portada)'}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <label className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] dark:bg-[#1A314D] dark:hover:bg-[#244266] text-white text-xs font-bold cursor-pointer transition">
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

            <label className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white text-xs font-bold cursor-pointer transition">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{busyAction === 'upload_image' ? 'Subiendo imagen...' : 'Subir imagen póster'}</span>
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
                className="min-h-[42px] px-4 py-2 rounded-full border border-[#E5E7EB] dark:border-[#1A314D] bg-white dark:bg-[#0E2239] text-xs font-bold text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer disabled:opacity-50 transition"
              >
                Dejar solo imagen
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Lista de medios guardados para la portada + botón de limpieza */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[13px] font-bold text-[#0B1A2D] dark:text-white">
            Archivos guardados para la portada: {files.length}
          </div>

          <button
            type="button"
            disabled={busyAction !== null || totalUnusedCount === 0}
            onClick={() => void handleCleanupUnused()}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/50 disabled:opacity-50 disabled:bg-[#F5F7F8] dark:disabled:bg-[#0E2239] disabled:border-[#E5E7EB] dark:disabled:border-[#1A314D] text-rose-700 dark:text-rose-300 disabled:text-[#64748B] text-xs font-bold cursor-pointer disabled:cursor-not-allowed transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>
              {busyAction === 'cleanup'
                ? 'Eliminando...'
                : `Limpiar archivos sin usar (${totalUnusedCount})`}
            </span>
          </button>
        </div>

        {files.length === 0 ? (
          <div className="p-4 rounded-[15px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] text-xs text-[#64748B] dark:text-slate-400">
            No hay archivos guardados para la portada todavía.
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] rounded-[16px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden">
            {files.map((file) => (
              <div
                key={file.path}
                className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-10 rounded-[10px] overflow-hidden bg-[#0B1A2D] border border-[#E5E7EB] dark:border-[#1A314D] shrink-0 flex items-center justify-center">
                    {file.kind === 'video' ? (
                      <Film className="w-4 h-4 text-[#B7F229]" />
                    ) : (
                      <img src={file.publicUrl} alt={file.name} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-bold text-[#0B1A2D] dark:text-white break-words">
                        {file.name}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                          file.isActive
                            ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30'
                            : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border border-[#E5E7EB] dark:border-[#1A314D]'
                        }`}
                      >
                        {file.isActive ? 'Activo' : 'Sin usar'}
                      </span>
                      <span className="text-[10.5px] font-semibold text-[#64748B] dark:text-slate-400">
                        {file.kind === 'video' ? 'Vídeo' : 'Imagen'}
                      </span>
                    </div>
                    <div className="text-[11.5px] text-[#64748B] dark:text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-0.5">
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
                        className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white hover:bg-[#F5F7F8] dark:bg-[#0E2239] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold cursor-pointer disabled:opacity-50 transition"
                      >
                        Usar como activo
                      </button>
                      <button
                        type="button"
                        disabled={busyAction !== null}
                        onClick={() => void handleDeleteSingleFile(file)}
                        aria-label={`Eliminar ${file.name}`}
                        className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-[#E5E7EB] dark:border-[#1A314D] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer disabled:opacity-50 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Encuadre y texto alternativo */}
      <div className="p-4 rounded-[16px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] font-bold text-[#0B1A2D] dark:text-white">
            Encuadre y texto alternativo
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Centro', value: '50% 50%' },
              { label: 'Arriba', value: '50% 25%' },
              { label: 'Abajo', value: '50% 75%' },
              { label: 'Izquierda', value: '28% 50%' },
              { label: 'Derecha', value: '72% 50%' },
            ].map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => {
                  setFocalInput(preset.value);
                  onDraftFocalPointChange?.(preset.value);
                }}
                className={`min-h-[34px] px-3 rounded-full text-[11.5px] font-bold border cursor-pointer transition ${
                  focalInput === preset.value
                    ? 'bg-[#0B1A2D] text-white border-[#0B1A2D] dark:bg-[#1A314D] dark:text-white dark:border-[#64748B]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] text-[#64748B] dark:text-slate-300 border-[#E5E7EB] dark:border-[#1A314D]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr_auto] gap-3 items-end">
          <div>
            <label htmlFor="hq-hero-focal" className={HQ_FORM_LABEL_CLASS}>
              Punto focal
            </label>
            <input
              id="hq-hero-focal"
              type="text"
              value={focalInput}
              onChange={(e) => {
                setFocalInput(e.target.value);
                onDraftFocalPointChange?.(e.target.value);
              }}
              placeholder="50% 50%"
              className={HQ_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="hq-hero-alt" className={HQ_FORM_LABEL_CLASS}>
              Texto alternativo de la imagen
            </label>
            <input
              id="hq-hero-alt"
              type="text"
              value={altInput}
              onChange={(e) => {
                setAltInput(e.target.value);
                onDraftImageAltChange?.(e.target.value);
              }}
              placeholder="Pista de pádel contemporánea gestionada con Setmio Pro"
              className={HQ_INPUT_CLASS}
            />
          </div>
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => {
              setBusyAction('meta');
              setErrorMsg('');
              setSuccessMsg('');
              const cleanFocal = focalInput.trim() || '50% 50%';
              const cleanAlt = altInput.trim();
              void callServerOrDirect(
                { action: 'save_meta', focalPoint: cleanFocal, imageAlt: cleanAlt },
                async () => {
                  await upsertSiteContentDirect('focal_point', cleanFocal);
                  await upsertSiteContentDirect('image_alt', cleanAlt);
                  return loadInventoryViaAuthenticatedClient();
                }
              )
                .then((updated) => {
                  applyInventoryState(updated);
                  setSuccessMsg('Encuadre y texto alternativo guardados.');
                  onNotify?.('Portada actualizada', 'Encuadre y texto alternativo guardados.', 'success');
                })
                .catch((err) => {
                  setErrorMsg(
                    err instanceof Error ? err.message : 'No se pudieron guardar los ajustes de la portada.'
                  );
                })
                .finally(() => setBusyAction(null));
            }}
            className="min-h-[46px] px-4 py-2 rounded-full bg-white hover:bg-[#F5F7F8] dark:bg-[#0E2239] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold cursor-pointer disabled:opacity-50 shrink-0 transition"
          >
            {busyAction === 'meta' ? 'Guardando...' : 'Guardar encuadre'}
          </button>
        </div>
      </div>

      {/* Pegar enlace directo si se desea */}
      <div className="pt-1 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-end">
        <div className="flex-1 min-w-0">
          <label htmlFor="hq-hero-manual-video" className={HQ_FORM_LABEL_CLASS}>
            Enlace directo al vídeo de portada
          </label>
          <input
            id="hq-hero-manual-video"
            type="text"
            value={manualVideoInput}
            onChange={(e) => setManualVideoInput(e.target.value)}
            placeholder="https://.../video-portada.mp4"
            className={HQ_INPUT_CLASS}
          />
        </div>
        <button
          type="button"
          disabled={busyAction !== null}
          onClick={() => void handleActivateUrl('video_url', manualVideoInput)}
          className="min-h-[46px] px-4 py-2 rounded-full bg-white hover:bg-[#F5F7F8] dark:bg-[#0E2239] dark:hover:bg-[#132A45] text-[#0B1A2D] dark:text-white border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold cursor-pointer disabled:opacity-50 shrink-0 transition"
        >
          Guardar enlace de vídeo
        </button>
      </div>
    </div>
  );
};
