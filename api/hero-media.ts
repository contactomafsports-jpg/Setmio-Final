import { createHmac, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const HERO_MEDIA_BUCKET = 'media';
export const HERO_STORAGE_PREFIX = 'hero';
export const HERO_MAX_VIDEO_BYTES = 15 * 1024 * 1024; // 15 MB
export const HERO_MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
export const HERO_MAX_VIDEO_LONG_EDGE = 1920; // 1080p
export const HERO_MAX_VIDEO_SHORT_EDGE = 1080;

const HERO_CONTENT_PAGE = 'inicio';
const HERO_CONTENT_SECTION = 'hero';
const ALLOWED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_JSON_BODY_BYTES = 64 * 1024;

interface SiteContentRow {
  id?: string | number;
  page: string;
  section: string;
  key: string;
  value?: string | null;
  media_url?: string | null;
  updated_at?: string | null;
}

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

export interface HeroSiteContentItem {
  id?: string | number;
  key: string;
  value: string;
  mediaUrl: string;
  updatedAt: string | null;
  isActive: boolean;
}

function getEnvConfig() {
  const supabaseUrl = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  ).trim();
  const supabaseServiceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const supabaseAnonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  const superadminPasscode = (process.env.SUPERADMIN_PASSCODE || '').trim();
  return {
    supabaseUrl,
    supabaseServiceRoleKey,
    supabaseAnonKey,
    superadminPasscode,
  };
}

function createAdminClient(): SupabaseClient | null {
  const { supabaseUrl, supabaseServiceRoleKey } = getEnvConfig();
  if (!supabaseUrl || !supabaseServiceRoleKey) return null;
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function createReadClient(): SupabaseClient | null {
  const { supabaseUrl, supabaseServiceRoleKey, supabaseAnonKey } = getEnvConfig();
  const key = supabaseServiceRoleKey || supabaseAnonKey;
  if (!supabaseUrl || !key) return null;
  return createClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const preParsed = (req as IncomingMessage & { body?: unknown }).body;
  if (preParsed && typeof preParsed === 'object' && !Buffer.isBuffer(preParsed)) {
    return preParsed as Record<string, unknown>;
  }
  if (typeof preParsed === 'string') {
    return JSON.parse(preParsed) as Record<string, unknown>;
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_JSON_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', (err) => reject(err));
  });
}

function formatMegabytes(bytes: number): string {
  return (bytes / (1024 * 1024)).toFixed(2).replace('.', ',');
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

function isSafeMediaUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && !trimmed.includes('..') && !trimmed.includes('\0');
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return true;
    if (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function sanitizeFileName(raw: string, fallbackExt: string): string {
  const base = raw.split(/[/\\]/).pop() || `hero-media.${fallbackExt}`;
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || `hero-media.${fallbackExt}`;
}

function isValidHeroStoragePath(path: string): boolean {
  if (!path || path.startsWith('/') || path.includes('..') || path.includes('\0')) {
    return false;
  }
  return path.startsWith(`${HERO_STORAGE_PREFIX}/`) || path.toLowerCase().includes('hero');
}

function extractBucketPathFromPublicUrl(publicUrl: string): string | null {
  const marker = `/storage/v1/object/public/${HERO_MEDIA_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  const rawPath = publicUrl.slice(idx + marker.length).split('?')[0];
  try {
    const decoded = decodeURIComponent(rawPath);
    if (!decoded || decoded.includes('..')) return null;
    return decoded;
  } catch {
    return null;
  }
}

function inferKind(name: string, mimeType: string): 'video' | 'image' {
  const lowerMime = mimeType.toLowerCase();
  if (lowerMime.startsWith('video/')) return 'video';
  if (lowerMime.startsWith('image/')) return 'image';
  return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(name) ? 'video' : 'image';
}

function signServerAdminToken(secret: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
  const payload = `setmio_hq.${expiresAt}`;
  const sig = createHmac('sha256', secret).update(payload).digest('hex');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyServerAdminToken(token: string, secret: string): boolean {
  if (!secret || !token.startsWith('setmio_hq.')) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [, expStr, providedSig] = parts;
  const expiresAt = Number(expStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;
  const expectedSig = createHmac('sha256', secret).update(`setmio_hq.${expStr}`).digest('hex');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}

async function authorizeSuperadmin(
  req: IncomingMessage,
  supabaseAdmin: SupabaseClient
): Promise<{ ok: true; authMode: 'supabase' | 'server_passcode' } | { ok: false; status: number; error: string }> {
  const authHeader = String(req.headers.authorization || '').trim();
  if (!authHeader.toLowerCase().startsWith('bearer ')) {
    return {
      ok: false,
      status: 401,
      error: 'Se requiere sesión autenticada de superadministrador para modificar medios del Hero.',
    };
  }

  const token = authHeader.slice(7).trim();
  const { supabaseServiceRoleKey, superadminPasscode } = getEnvConfig();

  if (token.startsWith('setmio_hq.')) {
    if (!superadminPasscode) {
      return {
        ok: false,
        status: 401,
        error: 'La clave de servidor (SUPERADMIN_PASSCODE) no está configurada.',
      };
    }
    const hmacSecret = `${supabaseServiceRoleKey}:${superadminPasscode}`;
    if (!verifyServerAdminToken(token, hmacSecret)) {
      return {
        ok: false,
        status: 401,
        error: 'Sesión de administrador caducada o inválida. Vuelve a autenticarte.',
      };
    }
    return { ok: true, authMode: 'server_passcode' };
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data?.user) {
    return {
      ok: false,
      status: 401,
      error: 'Sesión de Supabase Auth inválida o caducada.',
    };
  }

  const user = data.user;
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  const resolvedRole = String(
    profile?.role || user.user_metadata?.role || ''
  ).toLowerCase();
  const isOwnerEmail =
    (user.email || '').toLowerCase() === 'contactomafsports@gmail.com';

  if (resolvedRole !== 'superadmin' && !isOwnerEmail) {
    return {
      ok: false,
      status: 403,
      error: 'Acceso denegado: esta cuenta no tiene permisos de superadministrador.',
    };
  }

  return { ok: true, authMode: 'supabase' };
}

async function fetchHeroSiteContentRows(client: SupabaseClient): Promise<SiteContentRow[]> {
  const { data, error } = await client
    .from('site_content')
    .select('*')
    .eq('page', HERO_CONTENT_PAGE)
    .eq('section', HERO_CONTENT_SECTION)
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(`Error leyendo site_content: ${error.message}`);
  }
  return (data || []) as SiteContentRow[];
}

function pickCanonicalRows(rows: SiteContentRow[]) {
  const videoRow = rows.find((r) => r.key === 'video_url') || null;
  const imageRow = rows.find((r) => r.key === 'image_url') || null;
  const focalRow = rows.find((r) => r.key === 'focal_point') || null;
  const altRow = rows.find((r) => r.key === 'image_alt') || null;
  const activeVideoUrl = String(videoRow?.media_url || videoRow?.value || '').trim();
  const activeImageUrl = String(imageRow?.media_url || imageRow?.value || '').trim();
  const activeFocalPoint = String(focalRow?.value || '').trim() || '50% 50%';
  const activeImageAlt = String(altRow?.value || '').trim();
  return {
    videoRow,
    imageRow,
    focalRow,
    altRow,
    activeVideoUrl,
    activeImageUrl,
    activeFocalPoint,
    activeImageAlt,
  };
}

function isSafeFocalPoint(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 40) return false;
  return /^[0-9]{1,3}(?:\.[0-9]+)?%\s+[0-9]{1,3}(?:\.[0-9]+)?%$/.test(trimmed);
}

async function listHeroInventory(supabaseAdmin: SupabaseClient) {
  const rows = await fetchHeroSiteContentRows(supabaseAdmin);
  const {
    videoRow,
    imageRow,
    focalRow,
    altRow,
    activeVideoUrl,
    activeImageUrl,
    activeFocalPoint,
    activeImageAlt,
  } = pickCanonicalRows(rows);
  const activeVideoNorm = normalizeUrlForCompare(activeVideoUrl);
  const activeImageNorm = normalizeUrlForCompare(activeImageUrl);

  const collected = new Map<string, HeroMediaFileItem>();

  const addFileItem = (
    fullPath: string,
    item: {
      name: string;
      created_at?: string;
      updated_at?: string;
      metadata?: Record<string, unknown> | null;
    }
  ) => {
    const { data: urlData } = supabaseAdmin.storage.from(HERO_MEDIA_BUCKET).getPublicUrl(fullPath);
    const publicUrl = urlData.publicUrl;
    const norm = normalizeUrlForCompare(publicUrl);
    const mimeType = String(item.metadata?.mimetype || '');
    const sizeBytes = Number(item.metadata?.size || 0);
    const kind = inferKind(item.name, mimeType);
    const isActive =
      (Boolean(activeVideoNorm) && norm === activeVideoNorm) ||
      (Boolean(activeImageNorm) && norm === activeImageNorm);

    collected.set(fullPath, {
      path: fullPath,
      name: item.name,
      publicUrl,
      sizeBytes: Number.isFinite(sizeBytes) ? sizeBytes : 0,
      mimeType,
      kind,
      createdAt: item.created_at || null,
      updatedAt: item.updated_at || item.created_at || null,
      isActive,
    });
  };

  // 1. Listar carpeta hero/ en bucket 'media'
  const { data: heroFolderItems, error: heroListErr } = await supabaseAdmin.storage
    .from(HERO_MEDIA_BUCKET)
    .list(HERO_STORAGE_PREFIX, {
      limit: 200,
      sortBy: { column: 'created_at', order: 'desc' },
    });

  if (heroListErr) {
    throw new Error(`Error listando bucket media/hero: ${heroListErr.message}`);
  }

  for (const item of heroFolderItems || []) {
    if (!item.name || item.name === '.emptyFolderPlaceholder' || item.id === null) continue;
    addFileItem(`${HERO_STORAGE_PREFIX}/${item.name}`, item);
  }

  // 2. Listar archivos en la raíz del bucket 'media' relacionados con el hero o activos
  const { data: rootItems } = await supabaseAdmin.storage.from(HERO_MEDIA_BUCKET).list('', {
    limit: 200,
    sortBy: { column: 'created_at', order: 'desc' },
  });

  const activeStoragePaths = new Set(
    [activeVideoUrl, activeImageUrl]
      .map(extractBucketPathFromPublicUrl)
      .filter((p): p is string => Boolean(p))
  );

  for (const item of rootItems || []) {
    if (!item.name || item.name === '.emptyFolderPlaceholder' || item.id === null) continue;
    if (item.name.toLowerCase().includes('hero') || activeStoragePaths.has(item.name)) {
      addFileItem(item.name, item);
    }
  }

  const files = Array.from(collected.values()).sort((a, b) => {
    if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
    const tA = Date.parse(a.updatedAt || a.createdAt || '') || 0;
    const tB = Date.parse(b.updatedAt || b.createdAt || '') || 0;
    return tB - tA;
  });

  const siteContentRows: HeroSiteContentItem[] = rows.map((row) => {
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
    activeVideoUrl,
    activeImageUrl,
    activeFocalPoint,
    activeImageAlt,
    updatedAt: videoRow?.updated_at || imageRow?.updated_at || null,
    files,
    siteContentRows,
  };
}

async function upsertHeroSiteContentKey(
  supabaseAdmin: SupabaseClient,
  key: 'video_url' | 'image_url' | 'focal_point' | 'image_alt',
  val: string
) {
  const isMediaKey = key === 'video_url' || key === 'image_url';
  const mediaVal = isMediaKey ? val : '';
  const now = new Date().toISOString();
  const existingRows = await fetchHeroSiteContentRows(supabaseAdmin);
  const matchingRows = existingRows.filter((r) => r.key === key);

  if (matchingRows.length > 0) {
    const primary = matchingRows[0];
    let updateQuery = supabaseAdmin
      .from('site_content')
      .update({
        value: val,
        media_url: mediaVal,
        updated_at: now,
      });

    if (primary.id !== undefined && primary.id !== null) {
      updateQuery = updateQuery.eq('id', primary.id);
    } else {
      updateQuery = updateQuery
        .eq('page', HERO_CONTENT_PAGE)
        .eq('section', HERO_CONTENT_SECTION)
        .eq('key', key);
    }

    const { error } = await updateQuery;
    if (error) {
      throw new Error(`No se pudo actualizar site_content (${key}): ${error.message}`);
    }
  } else {
    const { error } = await supabaseAdmin.from('site_content').insert({
      page: HERO_CONTENT_PAGE,
      section: HERO_CONTENT_SECTION,
      key,
      value: val,
      media_url: mediaVal,
      updated_at: now,
    });
    if (error) {
      throw new Error(`No se pudo insertar site_content (${key}): ${error.message}`);
    }
  }

  return now;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const method = (req.method || 'GET').toUpperCase();
    const requestUrl = new URL(req.url || '/api/hero-media', 'http://localhost');
    const includeFiles = requestUrl.searchParams.get('includeFiles') === '1';

    if (method === 'GET' && !includeFiles) {
      const readClient = createReadClient();
      if (!readClient) {
        sendJson(res, 200, {
          configured: false,
          videoUrl: '',
          imageUrl: '',
          focalPoint: '50% 50%',
          imageAlt: '',
          updatedAt: null,
        });
        return;
      }

      const rows = await fetchHeroSiteContentRows(readClient);
      const { videoRow, activeVideoUrl, activeImageUrl, activeFocalPoint, activeImageAlt } =
        pickCanonicalRows(rows);
      sendJson(res, 200, {
        configured: true,
        videoUrl: isSafeMediaUrl(activeVideoUrl) ? activeVideoUrl : '',
        imageUrl: isSafeMediaUrl(activeImageUrl) ? activeImageUrl : '',
        focalPoint: isSafeFocalPoint(activeFocalPoint) ? activeFocalPoint : '50% 50%',
        imageAlt: activeImageAlt,
        updatedAt: videoRow?.updated_at || null,
      });
      return;
    }

    const supabaseAdmin = createAdminClient();
    if (!supabaseAdmin) {
      sendJson(res, 503, {
        error:
          'Falta configuración de Supabase en el servidor (SUPABASE_SERVICE_ROLE_KEY / URL).',
      });
      return;
    }

    if (method === 'GET' && includeFiles) {
      const authResult = await authorizeSuperadmin(req, supabaseAdmin);
      if (!authResult.ok) {
        sendJson(res, authResult.status, {
          error: authResult.error,
          requiresServerPasscode: Boolean(getEnvConfig().superadminPasscode),
        });
        return;
      }

      const inventory = await listHeroInventory(supabaseAdmin);
      sendJson(res, 200, {
        configured: true,
        authMode: authResult.authMode,
        ...inventory,
      });
      return;
    }

    if (method !== 'POST') {
      sendJson(res, 405, { error: 'Método no permitido.' });
      return;
    }

    let body: Record<string, unknown>;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      sendJson(res, code === 'PAYLOAD_TOO_LARGE' ? 413 : 400, {
        error: 'Cuerpo JSON inválido o demasiado grande.',
      });
      return;
    }

    const action = String(body.action || '').trim();

    if (action === 'unlock_admin') {
      const { supabaseServiceRoleKey, superadminPasscode } = getEnvConfig();
      if (!superadminPasscode) {
        sendJson(res, 400, {
          error:
            'SUPERADMIN_PASSCODE no está configurada en el servidor. Inicia sesión con tu cuenta de Supabase Auth.',
        });
        return;
      }
      const provided = String(body.passcode || '');
      const a = Buffer.from(provided, 'utf8');
      const b = Buffer.from(superadminPasscode, 'utf8');
      if (a.length !== b.length || !timingSafeEqual(a, b)) {
        sendJson(res, 401, { error: 'Clave de administrador incorrecta.' });
        return;
      }
      const signed = signServerAdminToken(`${supabaseServiceRoleKey}:${superadminPasscode}`);
      sendJson(res, 200, { token: signed.token, expiresAt: signed.expiresAt });
      return;
    }

    const authResult = await authorizeSuperadmin(req, supabaseAdmin);
    if (!authResult.ok) {
      sendJson(res, authResult.status, {
        error: authResult.error,
        requiresServerPasscode: Boolean(getEnvConfig().superadminPasscode),
      });
      return;
    }

    if (action === 'create_upload_url') {
      const kind = body.kind === 'image' ? 'image' : 'video';
      const fileName = String(body.fileName || '');
      const contentType = String(body.contentType || '').toLowerCase().trim();
      const fileSize = Number(body.fileSize || 0);
      const width = Number(body.width || 0);
      const height = Number(body.height || 0);

      if (!Number.isFinite(fileSize) || fileSize <= 0) {
        sendJson(res, 400, { error: 'Tamaño de archivo inválido.' });
        return;
      }

      if (kind === 'video') {
        if (fileSize > HERO_MAX_VIDEO_BYTES) {
          sendJson(res, 413, {
            error: `El vídeo pesa ${formatMegabytes(fileSize)} MB y supera el límite máximo de 15 MB.`,
          });
          return;
        }
        if (contentType && !ALLOWED_VIDEO_TYPES.has(contentType)) {
          sendJson(res, 400, {
            error: 'Formato de vídeo no admitido. Usa MP4 o WebM.',
          });
          return;
        }
        if (width > 0 && height > 0) {
          const longEdge = Math.max(width, height);
          const shortEdge = Math.min(width, height);
          if (longEdge > HERO_MAX_VIDEO_LONG_EDGE || shortEdge > HERO_MAX_VIDEO_SHORT_EDGE) {
            sendJson(res, 400, {
              error: `La resolución del vídeo (${width}×${height}) supera el máximo permitido de 1080p (1920×1080).`,
            });
            return;
          }
        }
      } else {
        if (fileSize > HERO_MAX_IMAGE_BYTES) {
          sendJson(res, 413, {
            error: `La imagen pesa ${formatMegabytes(fileSize)} MB y supera el límite máximo de 15 MB.`,
          });
          return;
        }
        if (contentType && !ALLOWED_IMAGE_TYPES.has(contentType)) {
          sendJson(res, 400, {
            error: 'Formato de imagen no admitido. Usa JPG, PNG o WebP.',
          });
          return;
        }
      }

      const fallbackExt = kind === 'video' ? 'mp4' : 'jpg';
      const cleanName = sanitizeFileName(fileName, fallbackExt);
      const storagePath = `${HERO_STORAGE_PREFIX}/${Date.now()}-${cleanName}`;

      const { data: signedData, error: signedErr } = await supabaseAdmin.storage
        .from(HERO_MEDIA_BUCKET)
        .createSignedUploadUrl(storagePath);

      if (signedErr || !signedData) {
        sendJson(res, 500, {
          error: `No se pudo generar la URL de subida en Storage: ${signedErr?.message || 'error desconocido'}`,
        });
        return;
      }

      const { data: publicUrlData } = supabaseAdmin.storage
        .from(HERO_MEDIA_BUCKET)
        .getPublicUrl(storagePath);

      sendJson(res, 200, {
        path: storagePath,
        token: signedData.token,
        signedUrl: signedData.signedUrl,
        publicUrl: publicUrlData.publicUrl,
      });
      return;
    }

    if (action === 'activate') {
      const key = body.key === 'image_url' ? 'image_url' : 'video_url';
      const rawUrl = String(body.url || '').trim();
      if (!isSafeMediaUrl(rawUrl)) {
        sendJson(res, 400, {
          error: 'URL de medio no válida. Solo se permiten URLs https:// o rutas /media/.',
        });
        return;
      }
      if (rawUrl.length > 2048) {
        sendJson(res, 400, { error: 'La URL supera la longitud máxima permitida.' });
        return;
      }

      await upsertHeroSiteContentKey(supabaseAdmin, key, rawUrl);
      const inventory = await listHeroInventory(supabaseAdmin);
      sendJson(res, 200, { ok: true, ...inventory });
      return;
    }

    if (action === 'save_meta') {
      const rawFocal = String(body.focalPoint || '').trim();
      const rawAlt = String(body.imageAlt || '').trim().slice(0, 260);
      if (rawFocal && !isSafeFocalPoint(rawFocal)) {
        sendJson(res, 400, { error: 'Formato de punto focal inválido.' });
        return;
      }
      if (rawFocal) {
        await upsertHeroSiteContentKey(supabaseAdmin, 'focal_point', rawFocal);
      }
      if (typeof body.imageAlt === 'string') {
        await upsertHeroSiteContentKey(supabaseAdmin, 'image_alt', rawAlt);
      }
      const inventory = await listHeroInventory(supabaseAdmin);
      sendJson(res, 200, { ok: true, ...inventory });
      return;
    }

    if (action === 'delete_file') {
      const targetPath = String(body.path || '').trim();
      if (!isValidHeroStoragePath(targetPath)) {
        sendJson(res, 400, { error: 'Ruta de archivo no permitida para borrado.' });
        return;
      }

      const inventory = await listHeroInventory(supabaseAdmin);
      const match = inventory.files.find((f) => f.path === targetPath);
      if (match?.isActive) {
        sendJson(res, 409, {
          error: 'No se puede eliminar un medio que está activo actualmente en el Hero.',
        });
        return;
      }

      const { error: removeErr } = await supabaseAdmin.storage
        .from(HERO_MEDIA_BUCKET)
        .remove([targetPath]);

      if (removeErr) {
        sendJson(res, 500, {
          error: `No se pudo eliminar el archivo de Storage: ${removeErr.message}`,
        });
        return;
      }

      const nextInventory = await listHeroInventory(supabaseAdmin);
      sendJson(res, 200, { ok: true, deletedFiles: 1, ...nextInventory });
      return;
    }

    if (action === 'cleanup_unused') {
      const inventory = await listHeroInventory(supabaseAdmin);
      const unusedPaths = inventory.files.filter((f) => !f.isActive).map((f) => f.path);

      let deletedFiles = 0;
      if (unusedPaths.length > 0) {
        const { error: removeErr } = await supabaseAdmin.storage
          .from(HERO_MEDIA_BUCKET)
          .remove(unusedPaths);
        if (removeErr) {
          sendJson(res, 500, {
            error: `Error al eliminar archivos sin usar de Storage: ${removeErr.message}`,
          });
          return;
        }
        deletedFiles = unusedPaths.length;
      }

      // Eliminar filas antiguas/sin usar de site_content (solo section='hero', manteniendo la fila activa video_url e image_url si está activa)
      const allRows = await fetchHeroSiteContentRows(supabaseAdmin);
      const { videoRow, imageRow, focalRow, altRow, activeImageUrl } = pickCanonicalRows(allRows);
      let deletedRows = 0;

      for (const row of allRows) {
        const keepAsVideo =
          videoRow && (row.id !== undefined ? row.id === videoRow.id : row === videoRow);
        const keepAsImage =
          imageRow &&
          Boolean(activeImageUrl) &&
          (row.id !== undefined ? row.id === imageRow.id : row === imageRow);
        const keepAsFocal =
          focalRow && (row.id !== undefined ? row.id === focalRow.id : row === focalRow);
        const keepAsAlt =
          altRow && (row.id !== undefined ? row.id === altRow.id : row === altRow);

        if (keepAsVideo || keepAsImage || keepAsFocal || keepAsAlt) continue;

        if (row.id !== undefined && row.id !== null) {
          const { error: delErr } = await supabaseAdmin
            .from('site_content')
            .delete()
            .eq('id', row.id);
          if (!delErr) deletedRows += 1;
        } else {
          const { error: delErr } = await supabaseAdmin
            .from('site_content')
            .delete()
            .eq('page', HERO_CONTENT_PAGE)
            .eq('section', HERO_CONTENT_SECTION)
            .eq('key', row.key);
          if (!delErr) deletedRows += 1;
        }
      }

      const nextInventory = await listHeroInventory(supabaseAdmin);
      sendJson(res, 200, {
        ok: true,
        deletedFiles,
        deletedRows,
        ...nextInventory,
      });
      return;
    }

    sendJson(res, 400, { error: 'Acción no reconocida en /api/hero-media.' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error interno en hero-media.';
    sendJson(res, 500, { error: message });
  }
}
