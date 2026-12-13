import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { checkPermission } from '../../lib/permissions';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  AiChannelId,
  AiConversacion,
  AiConversationStatus,
  AiKnowledgeCategory,
  AiPeriodFilter,
} from '../../types/aiAgent';
import {
  buildDemoDatasetForClub,
  ClubAiAgentDataset,
} from '../../data/aiAgentDemoData';
import { buildLocalOutboundMessage } from '../../services/aiChannelsConnector';
import { AiSummaryTab } from './ai-agent/AiSummaryTab';
import { AiConversationsTab } from './ai-agent/AiConversationsTab';
import { AiSettingsTab } from './ai-agent/AiSettingsTab';
import {
  AiPrivacyTab,
  AiQualityTab,
} from './ai-agent/AiQualityPrivacyTabs';

type AgentSectionTab =
  | 'resumen'
  | 'conversaciones'
  | 'ajustes'
  | 'calidad'
  | 'privacidad';

export function AdminAIAgent() {
  const {
    currentTenant,
    currentUser,
    venues,
    selectedVenueId,
    isConsolidatedView,
    setAdminTab,
    setNewBookingDraft,
    navigateToPlayerProfile,
    triggerDemoToast,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<AgentSectionTab>('resumen');
  const [period, setPeriod] = useState<AiPeriodFilter>('today');
  const [channelFilter, setChannelFilter] = useState<AiChannelId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<AiConversationStatus | 'all'>('all');
  const [inboxVenueFilter, setInboxVenueFilter] = useState<string>('all');
  const [inboxDateFilter, setInboxDateFilter] = useState<AiPeriodFilter | 'all'>('all');
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  // Estado aislado estrictamente por club_id (seguridad multi-club)
  const [datasetsByClub, setDatasetsByClub] = useState<
    Record<string, ClubAiAgentDataset>
  >({});

  const clubId = currentTenant.id;
  const primaryVenueId =
    venues.find((v) => v.id !== 'all')?.id || 'venue-san-mateo';

  const currentDataset: ClubAiAgentDataset = useMemo(() => {
    if (datasetsByClub[clubId]) {
      return datasetsByClub[clubId];
    }
    return buildDemoDatasetForClub(
      clubId,
      currentTenant.name,
      currentTenant.shortName,
      primaryVenueId
    );
  }, [datasetsByClub, clubId, currentTenant.name, currentTenant.shortName, primaryVenueId]);

  useEffect(() => {
    setDatasetsByClub((prev) => {
      if (prev[clubId]) return prev;
      return {
        ...prev,
        [clubId]: buildDemoDatasetForClub(
          clubId,
          currentTenant.name,
          currentTenant.shortName,
          primaryVenueId
        ),
      };
    });
    setActiveConversationId(null);
    setChannelFilter('all');
    setStatusFilter('all');
  }, [clubId, currentTenant.name, currentTenant.shortName, primaryVenueId]);

  // Sincroniza filtro de sede cuando cambia el selector unificado superior
  useEffect(() => {
    setInboxVenueFilter(isConsolidatedView ? 'all' : selectedVenueId);
  }, [selectedVenueId, isConsolidatedView]);

  const updateClubDataset = (
    updater: (prev: ClubAiAgentDataset) => ClubAiAgentDataset
  ) => {
    setDatasetsByClub((prev) => {
      const base =
        prev[clubId] ||
        buildDemoDatasetForClub(
          clubId,
          currentTenant.name,
          currentTenant.shortName,
          primaryVenueId
        );
      return {
        ...prev,
        [clubId]: updater(base),
      };
    });
  };

  // Control de permisos por rol
  const canViewConversations = checkPermission(
    currentUser.role,
    'view_ai_conversations',
    currentTenant.type,
    currentTenant.planId
  ).allowed;

  const canManageSettings = checkPermission(
    currentUser.role,
    'manage_ai_agent',
    currentTenant.type,
    currentTenant.planId
  ).allowed;

  // Filtrado por sede activa del club (o todas las sedes) y aislamiento estricto por club_id
  const venueScopedConversations = useMemo(() => {
    return currentDataset.conversaciones.filter((c) => {
      if (c.club_id !== clubId) return false;
      if (!isConsolidatedView && selectedVenueId !== 'all' && c.sede_id !== selectedVenueId) {
        return false;
      }
      return true;
    });
  }, [currentDataset.conversaciones, clubId, isConsolidatedView, selectedVenueId]);

  const allClubConversations = useMemo(
    () => currentDataset.conversaciones.filter((c) => c.club_id === clubId),
    [currentDataset.conversaciones, clubId]
  );

  const waitingForHumanCount = useMemo(
    () =>
      venueScopedConversations.filter((c) => c.estado === 'esperando_persona')
        .length,
    [venueScopedConversations]
  );

  const pendingReviewCount = useMemo(
    () =>
      currentDataset.para_revisar.filter(
        (r) => r.club_id === clubId && r.estado === 'pendiente'
      ).length,
    [currentDataset.para_revisar, clubId]
  );

  const nowTimeLabel = () => {
    const d = new Date();
    return `Hoy · ${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
  };

  const appendLog = (
    dataset: ClubAiAgentDataset,
    accion: string,
    detalle: string
  ): ClubAiAgentDataset['registro_actividad'] => [
    {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      club_id: clubId,
      usuario: currentUser.name,
      rol: currentUser.role === 'RECEPTION' ? 'Recepción' : 'Administrador',
      accion,
      detalle,
      fecha_hora: nowTimeLabel(),
    },
    ...dataset.registro_actividad,
  ];

  // Acciones de Bandeja de Conversaciones
  const handleTakeOver = (convId: string) => {
    updateClubDataset((ds) => ({
      ...ds,
      conversaciones: ds.conversaciones.map((c) =>
        c.id === convId
          ? {
              ...c,
              ia_pausada: true,
              estado: 'esperando_persona',
              asignado_a: currentUser.name,
            }
          : c
      ),
      registro_actividad: appendLog(
        ds,
        'Tomó conversación',
        `Detuvo la IA en conversación ${convId} para atención humana.`
      ),
    }));
    triggerDemoToast(
      'Conversación asignada a tu equipo',
      'La IA ha dejado de responder en este hilo.',
      'info'
    );
  };

  const handleReturnToAi = (convId: string) => {
    updateClubDataset((ds) => ({
      ...ds,
      conversaciones: ds.conversaciones.map((c) =>
        c.id === convId
          ? {
              ...c,
              ia_pausada: false,
              estado: 'ia_atendiendo',
            }
          : c
      ),
      registro_actividad: appendLog(
        ds,
        'Devolvió conversación a la IA',
        `Reactivó respuestas automáticas en ${convId}.`
      ),
    }));
    triggerDemoToast(
      'Conversación devuelta a la IA',
      'El asistente volverá a responder en este hilo.',
      'success'
    );
  };

  const handleMarkResolved = (convId: string) => {
    updateClubDataset((ds) => ({
      ...ds,
      conversaciones: ds.conversaciones.map((c) =>
        c.id === convId ? { ...c, estado: 'resuelta' } : c
      ),
      registro_actividad: appendLog(
        ds,
        'Marcó conversación resuelta',
        `Cerró la conversación ${convId}.`
      ),
    }));
    triggerDemoToast('Conversación resuelta', 'Estado actualizado en la bandeja Demo.', 'success');
  };

  const handleSendStaffReply = (convId: string, text: string) => {
    const conv = currentDataset.conversaciones.find((c) => c.id === convId);
    if (!conv) return;
    const msg = buildLocalOutboundMessage(
      convId,
      {
        club_id: clubId,
        canal: conv.canal,
        id_externo: conv.id_externo,
        texto: text,
        autor: 'persona',
      },
      currentUser.name
    );
    updateClubDataset((ds) => ({
      ...ds,
      mensajes: [...ds.mensajes, msg],
      conversaciones: ds.conversaciones.map((c) =>
        c.id === convId
          ? {
              ...c,
              ia_pausada: true,
              ultimo_mensaje: text,
              ultima_actividad_label: 'Ahora',
              ultima_actividad: new Date().toISOString(),
            }
          : c
      ),
    }));
  };

  const handleCreateBookingFromConv = (conv: AiConversacion) => {
    setNewBookingDraft({
      venueId: conv.sede_id,
      customerId: conv.cliente?.id,
      customerName: conv.anonimizada ? undefined : conv.cliente?.nombre,
    });
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/gestion/reservas/nueva');
    }
    setAdminTab('new_booking');
  };

  const handleViewCustomerProfile = (customerId: string) => {
    navigateToPlayerProfile(customerId, 'ai_agent');
  };

  // Acciones de Ajustes y Conocimiento
  const handleToggleChannelActive = (canal: AiChannelId) => {
    if (!canManageSettings) return;
    updateClubDataset((ds) => {
      const target = ds.canales.find((ch) => ch.canal === canal);
      const nextActive = target ? !target.activo : true;
      return {
        ...ds,
        canales: ds.canales.map((ch) =>
          ch.canal === canal ? { ...ch, activo: nextActive } : ch
        ),
        registro_actividad: appendLog(
          ds,
          `${nextActive ? 'Activó' : 'Pausó'} canal ${target?.nombre || canal}`,
          'Cambio en disponibilidad del canal (Demo).'
        ),
      };
    });
  };

  const handleUpdateAjustes = (
    updates: Partial<ClubAiAgentDataset['ajustes_del_agente']>,
    logLabel: string
  ) => {
    if (!canManageSettings) return;
    updateClubDataset((ds) => ({
      ...ds,
      ajustes_del_agente: {
        ...ds.ajustes_del_agente,
        ...updates,
        updated_at: nowTimeLabel(),
        updated_by: currentUser.name,
      },
      registro_actividad: appendLog(ds, logLabel, 'Ajustes del Agente IA actualizados.'),
    }));
    triggerDemoToast('Ajustes guardados', logLabel, 'success');
  };

  const handleAddKnowledge = (item: {
    categoria: AiKnowledgeCategory;
    titulo: string;
    contenido: string;
  }) => {
    if (!canManageSettings) return;
    updateClubDataset((ds) => ({
      ...ds,
      conocimiento: [
        {
          id: `know-${Date.now()}`,
          club_id: clubId,
          categoria: item.categoria,
          titulo: item.titulo,
          contenido: item.contenido,
          updated_at: nowTimeLabel(),
          updated_by: currentUser.name,
          isDemo: true,
        },
        ...ds.conocimiento,
      ],
      registro_actividad: appendLog(
        ds,
        'Añadió conocimiento del club',
        `"${item.titulo}" (${item.categoria}).`
      ),
    }));
    triggerDemoToast('Conocimiento añadido', 'El agente usará este dato en futuras respuestas.', 'success');
  };

  const handleUpdateKnowledge = (
    id: string,
    updates: { categoria: AiKnowledgeCategory; titulo: string; contenido: string }
  ) => {
    if (!canManageSettings) return;
    updateClubDataset((ds) => ({
      ...ds,
      conocimiento: ds.conocimiento.map((k) =>
        k.id === id
          ? {
              ...k,
              ...updates,
              updated_at: nowTimeLabel(),
              updated_by: currentUser.name,
            }
          : k
      ),
      registro_actividad: appendLog(
        ds,
        'Editó conocimiento del club',
        `Actualizó "${updates.titulo}".`
      ),
    }));
    triggerDemoToast('Conocimiento actualizado', 'Guardado correctamente.', 'success');
  };

  const handleDeleteKnowledge = (id: string) => {
    if (!canManageSettings) return;
    updateClubDataset((ds) => {
      const target = ds.conocimiento.find((k) => k.id === id);
      return {
        ...ds,
        conocimiento: ds.conocimiento.filter((k) => k.id !== id),
        registro_actividad: appendLog(
          ds,
          'Eliminó dato de conocimiento',
          target ? target.titulo : id
        ),
      };
    });
  };

  // Revisión y calidad -> Corregir respuesta y guardar en conocimiento
  const handleCorrectResponse = (
    reviewId: string,
    categoria: AiKnowledgeCategory,
    titulo: string,
    contenido: string
  ) => {
    if (!canManageSettings) return;
    const newKnowledgeId = `know-${Date.now()}`;
    updateClubDataset((ds) => ({
      ...ds,
      conocimiento: [
        {
          id: newKnowledgeId,
          club_id: clubId,
          categoria,
          titulo,
          contenido,
          updated_at: nowTimeLabel(),
          updated_by: currentUser.name,
          isDemo: true,
        },
        ...ds.conocimiento,
      ],
      para_revisar: ds.para_revisar.map((item) =>
        item.id === reviewId
          ? {
              ...item,
              estado: 'corregida',
              correccion_aplicada: contenido,
              conocimiento_id: newKnowledgeId,
            }
          : item
      ),
      registro_actividad: appendLog(
        ds,
        'Corrigió respuesta en Revisión',
        `Añadió "${titulo}" a la base de conocimiento.`
      ),
    }));
    triggerDemoToast(
      'Respuesta corregida',
      'Se ha guardado la respuesta oficial en Conocimiento del club.',
      'success'
    );
  };

  // Privacidad -> aviso, anonimizar o borrar conversación
  const handleUpdatePrivacyNotice = (enabled: boolean, text: string) => {
    handleUpdateAjustes(
      {
        mostrar_aviso_privacidad: enabled,
        aviso_privacidad_primer_mensaje: text,
      },
      enabled
        ? 'Actualizó aviso de privacidad del primer mensaje'
        : 'Desactivó aviso de privacidad del primer mensaje'
    );
  };

  const handleAnonymizeConversation = (convId: string) => {
    if (!canManageSettings) return;
    updateClubDataset((ds) => ({
      ...ds,
      conversaciones: ds.conversaciones.map((c) =>
        c.id === convId
          ? {
              ...c,
              anonimizada: true,
              id_externo: 'anonimizado',
              cliente: {
                nombre: 'Usuario anonimizado',
                esSocio: false,
              },
            }
          : c
      ),
      mensajes: ds.mensajes.map((m) =>
        m.conversacion_id === convId && m.autor === 'cliente'
          ? { ...m, autor_nombre: 'Usuario anonimizado' }
          : m
      ),
      registro_actividad: appendLog(
        ds,
        'Anonimizó conversación',
        `Datos personales eliminados manteniendo métricas (${convId}).`
      ),
    }));
    triggerDemoToast(
      'Conversación anonimizada',
      'Se han ocultado los datos personales del cliente.',
      'info'
    );
  };

  const handleDeleteConversation = (convId: string) => {
    if (!canManageSettings) return;
    updateClubDataset((ds) => ({
      ...ds,
      conversaciones: ds.conversaciones.filter((c) => c.id !== convId),
      mensajes: ds.mensajes.filter((m) => m.conversacion_id !== convId),
      acciones_del_agente: ds.acciones_del_agente.filter(
        (a) => a.conversacion_id !== convId
      ),
      para_revisar: ds.para_revisar.filter(
        (r) => r.conversacion_id !== convId
      ),
      registro_actividad: appendLog(
        ds,
        'Borró conversación',
        `Eliminó historial completo de mensajes (${convId}).`
      ),
    }));
    if (activeConversationId === convId) {
      setActiveConversationId(null);
    }
    triggerDemoToast(
      'Conversación borrada',
      'La conversación y sus mensajes han sido eliminados.',
      'info'
    );
  };

  const subTabs: Array<{ id: AgentSectionTab; label: string; count?: number }> = [
    { id: 'resumen', label: 'Resumen' },
    {
      id: 'conversaciones',
      label: 'Conversaciones',
      count: waitingForHumanCount > 0 ? waitingForHumanCount : undefined,
    },
    { id: 'ajustes', label: 'Ajustes' },
    {
      id: 'calidad',
      label: 'Revisión y calidad',
      count: pendingReviewCount > 0 ? pendingReviewCount : undefined,
    },
    { id: 'privacidad', label: 'Privacidad' },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-5 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased">
      {/* Cabecera unificada idéntica a Inicio y TPV */}
      <AdminSectionHeader
        title="Agente IA"
        showVenueChip={false}
        titleBadge={
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-semibold text-[#64748B] dark:text-slate-300">
            Demo · Canales sin conectar
          </span>
        }
      />

      {/* Navegación interna minimalista */}
      <nav
        aria-label="Secciones de Agente IA"
        className="flex items-center gap-1.5 pb-3 border-b border-slate-200/80 dark:border-[#1A314D] overflow-x-auto no-scrollbar"
      >
        {subTabs.map((tab) => {
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`min-h-[38px] px-4 py-2 rounded-full text-xs sm:text-[13px] font-bold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
                isActive
                  ? 'bg-[#0B1A2D] text-white dark:bg-[#B7F229] dark:text-[#0B1A2D] shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-[#0B1A2D] dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-[#0E2239]'
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && tab.count > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#8B5CF6]/15 text-[#6D28D9] dark:text-[#C4B5FD] text-[10px] font-bold tabular-nums">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Contenido activo */}
      {activeSubTab === 'resumen' && (
        <AiSummaryTab
          conversaciones={venueScopedConversations}
          period={period}
          onChangePeriod={setPeriod}
          selectedChannel={channelFilter}
          onSelectChannel={setChannelFilter}
          waitingCount={waitingForHumanCount}
          onOpenWaitingInbox={() => {
            setStatusFilter('esperando_persona');
            setChannelFilter('all');
            setActiveSubTab('conversaciones');
          }}
          onOpenChannelInInbox={(canal) => {
            setChannelFilter(canal);
            setStatusFilter('all');
            setActiveSubTab('conversaciones');
          }}
        />
      )}

      {activeSubTab === 'conversaciones' && (
        <AiConversationsTab
          canViewConversations={canViewConversations}
          conversaciones={allClubConversations}
          mensajes={currentDataset.mensajes.filter((m) => m.club_id === clubId)}
          acciones={currentDataset.acciones_del_agente.filter(
            (a) => a.club_id === clubId
          )}
          venues={venues}
          selectedChannelFilter={channelFilter}
          onChangeChannelFilter={setChannelFilter}
          selectedStatusFilter={statusFilter}
          onChangeStatusFilter={setStatusFilter}
          selectedVenueFilter={inboxVenueFilter}
          onChangeVenueFilter={setInboxVenueFilter}
          selectedDateFilter={inboxDateFilter}
          onChangeDateFilter={setInboxDateFilter}
          activeConversationId={activeConversationId}
          onSelectConversation={setActiveConversationId}
          onTakeOver={handleTakeOver}
          onReturnToAi={handleReturnToAi}
          onMarkResolved={handleMarkResolved}
          onSendStaffReply={handleSendStaffReply}
          onCreateBookingFromConv={handleCreateBookingFromConv}
          onViewCustomerProfile={handleViewCustomerProfile}
        />
      )}

      {activeSubTab === 'ajustes' && (
        <AiSettingsTab
          canManageSettings={canManageSettings}
          canales={currentDataset.canales.filter((c) => c.club_id === clubId)}
          ajustes={currentDataset.ajustes_del_agente}
          conocimiento={currentDataset.conocimiento.filter(
            (k) => k.club_id === clubId
          )}
          onToggleChannelActive={handleToggleChannelActive}
          onUpdateAjustes={handleUpdateAjustes}
          onAddKnowledge={handleAddKnowledge}
          onUpdateKnowledge={handleUpdateKnowledge}
          onDeleteKnowledge={handleDeleteKnowledge}
        />
      )}

      {activeSubTab === 'calidad' && (
        <AiQualityTab
          canManageSettings={canManageSettings}
          paraRevisar={currentDataset.para_revisar.filter(
            (r) => r.club_id === clubId
          )}
          registroActividad={currentDataset.registro_actividad.filter(
            (l) => l.club_id === clubId
          )}
          onCorrectResponse={handleCorrectResponse}
        />
      )}

      {activeSubTab === 'privacidad' && (
        <AiPrivacyTab
          canManageSettings={canManageSettings}
          canViewConversations={canViewConversations}
          ajustes={currentDataset.ajustes_del_agente}
          conversaciones={allClubConversations}
          onUpdatePrivacyNotice={handleUpdatePrivacyNotice}
          onAnonymizeConversation={handleAnonymizeConversation}
          onDeleteConversation={handleDeleteConversation}
        />
      )}
    </div>
  );
}

export default AdminAIAgent;
