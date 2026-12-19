import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  History,
  Lock,
  ShieldCheck,
  Star,
  Trash2,
  UserX,
} from 'lucide-react';
import {
  AiActivityLogEntry,
  AiAjustesAgente,
  AiConversacion,
  AiKnowledgeCategory,
  AiRevisionItem,
} from '../../../types/aiAgent';
import { useApp } from '../../../context/AppContext';
import { adminT, localizeRelativeTimestamp } from '../../../lib/adminI18n';
import { ChannelBadge } from './ChannelBadge';

interface AiQualityTabProps {
  canManageSettings: boolean;
  paraRevisar: AiRevisionItem[];
  registroActividad: AiActivityLogEntry[];
  onCorrectResponse: (
    reviewId: string,
    categoria: AiKnowledgeCategory,
    titulo: string,
    contenido: string
  ) => void;
}

export const AiQualityTab: React.FC<AiQualityTabProps> = ({
  canManageSettings,
  paraRevisar,
  registroActividad,
  onCorrectResponse,
}) => {
  const { adminLanguage } = useApp();
  const tt = (key: string, params?: Record<string, string | number>) => adminT(adminLanguage, key, params);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [categoria, setCategoria] = useState<AiKnowledgeCategory>('faq');
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');

  const pendingItems = paraRevisar.filter((r) => r.estado === 'pendiente');

  const startCorrection = (item: AiRevisionItem) => {
    setEditingId(item.id);
    setCategoria('faq');
    setTitulo(item.pregunta_cliente);
    setContenido(item.respuesta_ia);
  };

  const handleSaveCorrection = (e: React.FormEvent, item: AiRevisionItem) => {
    e.preventDefault();
    if (!titulo.trim() || !contenido.trim()) return;
    onCorrectResponse(item.id, categoria, titulo.trim(), contenido.trim());
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Para revisar */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#8B5CF6]" />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
                {tt('ai.qual.title', { count: pendingItems.length })}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tt('ai.qual.desc')}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 shrink-0">
            {tt('ai.qual.badge')}
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-white/5">
          {paraRevisar.map((item) => {
            const isEditing = editingId === item.id;
            const isFixed = item.estado === 'corregida';

            return (
              <div key={item.id} className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-sm font-bold text-[#0B1A2D] dark:text-white">
                      {item.cliente_nombre}
                    </span>
                    <ChannelBadge canal={item.canal} compact lang={adminLanguage} />
                    <span className="text-[11px] text-slate-400">{localizeRelativeTimestamp(item.hora, adminLanguage)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {typeof item.valoracion === 'number' && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0B1A2D] dark:text-slate-200 tabular-nums">
                        <Star className="w-3.5 h-3.5 text-[#8B5CF6]" />
                        {item.valoracion}/5
                      </span>
                    )}
                    <span
                      className={`text-[11px] font-bold ${
                        isFixed
                          ? 'text-[#0B1A2D] dark:text-[#B7F229]'
                          : 'text-[#8B5CF6]'
                      }`}
                    >
                      {isFixed ? tt('ai.qual.fixed') : tt('ai.qual.pending')}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D]">
                    <span className="text-[11px] font-bold text-slate-400 block mb-1">
                      {tt('ai.qual.clientQ')}
                    </span>
                    <p className="text-[#0B1A2D] dark:text-slate-100">
                      {item.pregunta_cliente}
                    </p>
                  </div>
                  <div className="p-3 rounded-[16px] bg-slate-50 dark:bg-[#071220] border border-slate-200/70 dark:border-[#1A314D]">
                    <span className="text-[11px] font-bold text-slate-400 block mb-1">
                      {tt('ai.qual.aiA')}
                    </span>
                    <p className="text-slate-600 dark:text-slate-300">
                      {item.respuesta_ia}
                    </p>
                  </div>
                </div>

                {isFixed && item.correccion_aplicada && (
                  <div className="p-3 rounded-[16px] bg-[#B7F229]/20 dark:bg-[#B7F229]/12 border border-[#B7F229]/50 text-xs flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#0B1A2D] dark:text-[#B7F229] block">
                        {tt('ai.qual.officialSaved')}
                      </span>
                      <span className="text-[#0B1A2D] dark:text-slate-200">
                        {item.correccion_aplicada}
                      </span>
                    </div>
                  </div>
                )}

                {!isFixed && !isEditing && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!canManageSettings}
                      onClick={() => startCorrection(item)}
                      className="min-h-[40px] px-4 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
                    >
                      {tt('ai.qual.correctBtn')}
                    </button>
                  </div>
                )}

                {isEditing && (
                  <form
                    onSubmit={(e) => handleSaveCorrection(e, item)}
                    className="p-4 rounded-[18px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <select
                        value={categoria}
                        onChange={(e) =>
                          setCategoria(e.target.value as AiKnowledgeCategory)
                        }
                        className="min-h-[44px] px-3 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-white"
                      >
                        <option value="faq">{tt('ai.set.cat.faq')}</option>
                        <option value="tarifas">{tt('ai.set.cat.tarifas')}</option>
                        <option value="horarios">{tt('ai.set.cat.horarios')}</option>
                        <option value="normas">{tt('ai.set.cat.normas')}</option>
                        <option value="ubicacion">{tt('ai.set.cat.ubicacion')}</option>
                      </select>
                      <input
                        type="text"
                        value={titulo}
                        onChange={(e) => setTitulo(e.target.value)}
                        placeholder={tt('ai.qual.titlePh')}
                        className="sm:col-span-2 min-h-[44px] px-3 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={contenido}
                      onChange={(e) => setContenido(e.target.value)}
                      placeholder={tt('ai.qual.contentPh')}
                      className="w-full px-3 py-2 rounded-[15px] bg-white dark:bg-[#0E2239] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white resize-none"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold text-slate-500 hover:text-[#0B1A2D] dark:hover:text-white cursor-pointer"
                      >
                        {tt('common.cancel')}
                      </button>
                      <button
                        type="submit"
                        className="min-h-[40px] px-4 py-2 rounded-full bg-[#0B1A2D] text-white text-xs font-bold cursor-pointer"
                      >
                        {tt('ai.set.kbSave')}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Registro de actividad */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 flex items-center gap-2">
          <History className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
              {tt('ai.qual.logTitle')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tt('ai.qual.logDesc')}
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-white/5">
          {registroActividad.map((log) => (
            <div
              key={log.id}
              className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs"
            >
              <div className="min-w-0">
                <span className="font-bold text-[#0B1A2D] dark:text-white">
                  {log.usuario}
                </span>{' '}
                <span className="text-slate-400">({log.rol})</span>
                <span className="mx-1.5 text-slate-300">{' '}·{' '}</span>
                <span className="font-semibold text-[#0B1A2D] dark:text-[#B7F229]">{log.accion}</span>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  {log.detalle}
                </p>
              </div>
              <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                {localizeRelativeTimestamp(log.fecha_hora, adminLanguage)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

interface AiPrivacyTabProps {
  canManageSettings: boolean;
  canViewConversations: boolean;
  ajustes: AiAjustesAgente;
  conversaciones: AiConversacion[];
  onUpdatePrivacyNotice: (enabled: boolean, text: string) => void;
  onAnonymizeConversation: (convId: string) => void;
  onDeleteConversation: (convId: string) => void;
}

export const AiPrivacyTab: React.FC<AiPrivacyTabProps> = ({
  canManageSettings,
  canViewConversations,
  ajustes,
  conversaciones,
  onUpdatePrivacyNotice,
  onAnonymizeConversation,
  onDeleteConversation,
}) => {
  const { adminLanguage } = useApp();
  const tt = (key: string, params?: Record<string, string | number>) => adminT(adminLanguage, key, params);
  const [noticeEnabled, setNoticeEnabled] = useState(
    ajustes.mostrar_aviso_privacidad
  );
  const [noticeText, setNoticeText] = useState(
    ajustes.aviso_privacidad_primer_mensaje
  );

  React.useEffect(() => {
    setNoticeEnabled(ajustes.mostrar_aviso_privacidad);
    setNoticeText(ajustes.aviso_privacidad_primer_mensaje);
  }, [ajustes.mostrar_aviso_privacidad, ajustes.aviso_privacidad_primer_mensaje]);

  return (
    <div className="space-y-6">
      {/* Reglas de privacidad y permisos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-5 border border-[#E5E7EB] dark:border-[#1A314D] space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
            <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
              {tt('ai.priv.minTitle')}
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {tt('ai.priv.minDesc')}
          </p>
        </div>

        <div className="bg-white dark:bg-[#0E2239] rounded-[20px] p-5 border border-[#E5E7EB] dark:border-[#1A314D] space-y-2">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229]" />
            <h3 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
              {tt('ai.priv.rbacTitle')}
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {tt('ai.priv.rbacDesc')}
          </p>
        </div>
      </div>

      {/* Aviso de privacidad configurable en el primer mensaje */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[20px] p-5 border border-[#E5E7EB] dark:border-[#1A314D] space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
              {tt('ai.priv.noticeTitle')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tt('ai.priv.noticeDesc')}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={noticeEnabled}
            disabled={!canManageSettings}
            onClick={() => setNoticeEnabled(!noticeEnabled)}
            className={`w-9 h-5 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer disabled:opacity-50 ${
              noticeEnabled
                ? 'bg-[#0B1A2D] dark:bg-[#0B1A2D] border border-[#0B1A2D] dark:border-[#B7F229]/60'
                : 'bg-[#E5E7EB] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D]'
            }`}
          >
            <span
              className={`block w-3.5 h-3.5 rounded-full transition-transform ${
                noticeEnabled ? 'translate-x-4 bg-[#B7F229]' : 'translate-x-0 bg-white dark:bg-[#64748B]'
              }`}
            />
          </button>
        </div>

        <textarea
          rows={2}
          disabled={!canManageSettings || !noticeEnabled}
          value={noticeText}
          onChange={(e) => setNoticeText(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-[15px] bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-medium text-[#0B1A2D] dark:text-white resize-none disabled:opacity-60"
        />

        {canManageSettings && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onUpdatePrivacyNotice(noticeEnabled, noticeText.trim())}
              className="min-h-[44px] px-5 py-2 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white text-xs font-bold transition cursor-pointer"
            >
              {tt('ai.priv.saveNotice')}
            </button>
          </div>
        )}
      </section>

      {/* Borrar o anonimizar conversaciones */}
      <section className="bg-white dark:bg-[#0E2239] rounded-[20px] border border-[#E5E7EB] dark:border-[#1A314D] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0B1A2D] dark:text-white">
              {tt('ai.priv.manageTitle')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tt('ai.priv.manageDesc')}
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 shrink-0">
            {tt('ai.priv.badge')}
          </span>
        </div>

        {!canViewConversations ? (
          <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            {tt('ai.priv.noPerm')}
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {conversaciones.map((conv) => (
              <div
                key={conv.id}
                className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                      {conv.anonimizada
                        ? tt('ai.anonUser')
                        : conv.cliente?.nombre || conv.id_externo}
                    </span>
                    <ChannelBadge canal={conv.canal} compact lang={adminLanguage} />
                    <span className="text-[11px] text-slate-400">
                      · {localizeRelativeTimestamp(conv.ultima_actividad_label, adminLanguage)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {conv.ultimo_mensaje}
                  </p>
                </div>

                {canManageSettings && (
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    <button
                      type="button"
                      disabled={conv.anonimizada}
                      onClick={() => onAnonymizeConversation(conv.id)}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-xs font-semibold text-[#0B1A2D] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#132A45] disabled:opacity-40 inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <UserX className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                      <span>{conv.anonimizada ? tt('ai.priv.anonymized') : tt('ai.priv.anonymize')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteConversation(conv.id)}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-semibold text-[#64748B] dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{tt('ai.priv.delete')}</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
