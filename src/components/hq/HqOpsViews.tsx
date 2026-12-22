import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { AuditLogItem, Tenant } from '../../types/database';
import { formatSpanishDate, formatSpanishDateTime, formatTenantType } from './hqData';
import {
  HqIncidentSeverity,
  HqIncidentStatus,
  HqPlatformIncident,
  HqPlatformUser,
  HqUserRoleCode,
  HqUserStatus,
  formatIncidentSeverity,
  formatIncidentStatus,
  formatPlatformUserRole,
} from './hqOpsStore';
import {
  HQ_BADGE_DANGER,
  HQ_BADGE_NEUTRAL,
  HQ_BADGE_SUCCESS,
  HQ_BADGE_WARNING,
  HQ_BTN_PRIMARY,
  HQ_BTN_SECONDARY,
  HQ_CARD_CLASS,
  HQ_DIVIDER_LIST_CLASS,
  HQ_FORM_LABEL_CLASS,
  HQ_INPUT_CLASS,
  HqCollapsibleTitle,
  HqDetailHeader,
  HqFilterFormPage,
  HqFilterOptionGrid,
  HqInfoRow,
  HqKPIStrip,
  HqSearchFilterRow,
  HqTaskSheet,
  useHqScrollReset,
} from './HqUI';

function getRoleBadgeClass(role: HqUserRoleCode): string {
  if (role === 'SUPERADMIN') return HQ_BADGE_SUCCESS;
  return HQ_BADGE_NEUTRAL;
}

function getSeverityBadgeClass(severity: HqIncidentSeverity): string {
  if (severity === 'high') return HQ_BADGE_DANGER;
  if (severity === 'medium') return HQ_BADGE_WARNING;
  return HQ_BADGE_NEUTRAL;
}

function getIncidentStatusBadgeClass(status: HqIncidentStatus): string {
  if (status === 'resolved') return HQ_BADGE_SUCCESS;
  if (status === 'in_review') return HQ_BADGE_WARNING;
  return HQ_BADGE_DANGER;
}

/* ============================================================================
   1. PLATFORM USERS & ROLES (/superadmin/usuarios)
   ============================================================================ */

export const HqUsersListPage: React.FC<{
  users: HqPlatformUser[];
  search: string;
  onSearchChange: (val: string) => void;
  roleFilter: 'all' | HqUserRoleCode;
  statusFilter: 'all' | HqUserStatus;
  onClearFilters: () => void;
  onOpenFilters: () => void;
  onOpenUser: (id: string) => void;
}> = ({
  users,
  search,
  onSearchChange,
  roleFilter,
  statusFilter,
  onClearFilters,
  onOpenFilters,
  onOpenUser,
}) => {
  const q = search.trim().toLowerCase();
  const filtered = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (statusFilter !== 'all' && u.status !== statusFilter) return false;
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.roleLabel.toLowerCase().includes(q) ||
      u.scopeLabel.toLowerCase().includes(q)
    );
  });

  const superadminCount = users.filter((u) => u.role === 'SUPERADMIN').length;
  const ownersCount = users.filter((u) => u.role === 'TENANT_OWNER').length;
  const activeFilters = (roleFilter !== 'all' ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0);

  return (
    <div className="space-y-5">
      <HqCollapsibleTitle
        eyebrow="Plataforma · Accesos y permisos"
        title="Usuarios y roles"
      />

      <HqKPIStrip
        items={[
          { id: 'total', label: 'Usuarios', value: users.length, hint: 'HQ y clientes', icon: Users },
          {
            id: 'superadmin',
            label: 'Superadmin',
            value: superadminCount,
            hint: 'Acceso global',
            icon: ShieldCheck,
          },
          {
            id: 'owners',
            label: 'Propietarios',
            value: ownersCount,
            hint: 'Responsables club',
            icon: Building2,
          },
        ]}
      />

      <HqSearchFilterRow
        searchValue={search}
        onSearchChange={onSearchChange}
        placeholder="Buscar usuario, correo o rol..."
        onOpenFilters={onOpenFilters}
        activeFiltersCount={activeFilters}
      />

      {activeFilters > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {roleFilter !== 'all' && (
            <span className={HQ_BADGE_NEUTRAL}>Rol: {formatPlatformUserRole(roleFilter)}</span>
          )}
          {statusFilter !== 'all' && (
            <span className={HQ_BADGE_NEUTRAL}>
              Estado: {statusFilter === 'active' ? 'Activo' : 'Suspendido'}
            </span>
          )}
          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-1.5`}>
          <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            No se encontraron usuarios
          </p>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Prueba con otro correo, nombre o limpia los filtros activos.
          </p>
        </div>
      ) : (
        <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Usuarios de plataforma">
          {filtered.map((user) => (
            <button
              key={user.id}
              type="button"
              onClick={() => onOpenUser(user.id)}
              className="w-full px-4 py-3.5 flex items-center gap-3.5 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
            >
              <div
                aria-hidden="true"
                className="w-11 h-11 rounded-full bg-[#0B1A2D] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0"
              >
                <span className="text-xs font-extrabold tracking-tight text-white dark:text-[#B7F229]">
                  {user.initials}
                </span>
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
                    {user.name}
                  </span>
                  <span className={getRoleBadgeClass(user.role)}>{user.roleLabel}</span>
                  <span className={user.status === 'active' ? HQ_BADGE_SUCCESS : HQ_BADGE_DANGER}>
                    {user.status === 'active' ? 'Activo' : 'Suspendido'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs font-medium text-[#64748B] dark:text-slate-400">
                  <span className="break-all">{user.email}</span>
                  <span>Ámbito: {user.scopeLabel}</span>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
            </button>
          ))}
        </section>
      )}
    </div>
  );
};

export const HqUsersFiltersPage: React.FC<{
  roleFilter: 'all' | HqUserRoleCode;
  statusFilter: 'all' | HqUserStatus;
  onBack: () => void;
  onApply: (next: { roleFilter: 'all' | HqUserRoleCode; statusFilter: 'all' | HqUserStatus }) => void;
  onClear: () => void;
}> = ({ roleFilter, statusFilter, onBack, onApply }) => {
  const [draftRole, setDraftRole] = useState(roleFilter);
  const [draftStatus, setDraftStatus] = useState(statusFilter);

  return (
    <HqFilterFormPage
      eyebrow="Usuarios y roles · Plataforma"
      onBack={onBack}
      onApply={() => onApply({ roleFilter: draftRole, statusFilter: draftStatus })}
      canClear={draftRole !== 'all' || draftStatus !== 'all'}
      onClear={() => {
        setDraftRole('all');
        setDraftStatus('all');
      }}
    >
      <HqFilterOptionGrid
        label="Rol de plataforma"
        value={draftRole}
        onChange={setDraftRole}
        columnsClass="grid-cols-1 sm:grid-cols-2"
        options={[
          { value: 'all', label: 'Todos' },
          { value: 'SUPERADMIN', label: 'Superadministrador' },
          { value: 'RECEPTION', label: 'Soporte HQ' },
          { value: 'TENANT_OWNER', label: 'Propietario' },
        ]}
      />

      <HqFilterOptionGrid
        label="Estado de la cuenta"
        value={draftStatus}
        onChange={setDraftStatus}
        columnsClass="grid-cols-1 sm:grid-cols-3"
        options={[
          { value: 'all', label: 'Todos' },
          { value: 'active', label: 'Activo' },
          { value: 'suspended', label: 'Suspendido' },
        ]}
      />
    </HqFilterFormPage>
  );
};

export const HqUserDetailPage: React.FC<{
  user: HqPlatformUser;
  auditLogs: AuditLogItem[];
  onBack: () => void;
  onOpenTenant?: (tenantId: string) => void;
  onOpenAudit: () => void;
  onOpenAuditItem: (id: string) => void;
  onCopyEmail: () => void;
}> = ({ user, auditLogs, onBack, onOpenTenant, onOpenAudit, onOpenAuditItem, onCopyEmail }) => {
  useHqScrollReset(`user-detail-${user.id}`);

  const relatedLogs = auditLogs
    .filter((l) => (l.actor || '').trim().toLowerCase() === user.email.trim().toLowerCase())
    .slice(0, 3);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <HqDetailHeader
        title={user.name}
        compactTitle={user.name}
        initials={user.initials}
        onBack={onBack}
        stickyBadge={<span className={getRoleBadgeClass(user.role)}>{user.roleLabel}</span>}
        primaryMeta={
          <>
            <span className={getRoleBadgeClass(user.role)}>{user.roleLabel}</span>
            <span aria-hidden="true">·</span>
            <span className={user.status === 'active' ? HQ_BADGE_SUCCESS : HQ_BADGE_DANGER}>
              {user.status === 'active' ? 'Activo' : 'Suspendido'}
            </span>
          </>
        }
        secondaryMeta={<span className="break-all">{user.email}</span>}
        actions={
          user.tenantId && onOpenTenant
            ? [
                {
                  id: 'open-client',
                  label: 'Ver cliente',
                  icon: Building2,
                  variant: 'primary',
                  onClick: () => onOpenTenant(user.tenantId!),
                },
              ]
            : [
                {
                  id: 'open-audit',
                  label: 'Ver Auditoría',
                  icon: Clock,
                  variant: 'primary',
                  onClick: onOpenAudit,
                },
              ]
        }
        menuItems={[
          {
            id: 'copy-email',
            label: 'Copiar correo',
            icon: Copy,
            onClick: onCopyEmail,
          },
          ...(user.tenantId
            ? [
                {
                  id: 'menu-audit',
                  label: 'Ver Auditoría',
                  icon: Clock,
                  onClick: onOpenAudit,
                },
              ]
            : []),
        ]}
      />

      <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Resumen de acceso">
        <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
          <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
            Resumen de acceso
          </h2>
        </div>
        <HqInfoRow label="Rol legible" value={user.roleLabel} />
        <HqInfoRow label="Estado" value={user.status === 'active' ? 'Activo' : 'Suspendido'} />
        <HqInfoRow label="Ámbito" value={user.scopeLabel} />
        <HqInfoRow label="Correo electrónico" value={user.email} />
        {user.tenantTypeLabel && <HqInfoRow label="Tipo de entidad" value={user.tenantTypeLabel} />}
        {user.planLabel && <HqInfoRow label="Plan asociado" value={user.planLabel} />}
        <HqInfoRow
          label="Última actividad"
          value={
            user.lastActivityTimestamp
              ? `${user.lastActivitySummary} · ${formatSpanishDateTime(user.lastActivityTimestamp)}`
              : user.lastActivitySummary
          }
        />
      </section>

      <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Permisos del rol">
        <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
          <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
            Alcance y permisos de {user.roleLabel}
          </h2>
        </div>
        <div className="px-4 py-3.5">
          <ul className="space-y-1.5 text-[13.5px] text-[#0B1A2D] dark:text-slate-200 list-disc pl-4 leading-relaxed">
            {user.permissions.map((perm, idx) => (
              <li key={idx}>{perm}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Actividad reciente">
        <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
            Actividad en Auditoría
          </h2>
          <button
            type="button"
            onClick={onOpenAudit}
            className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
          >
            Ver todo
          </button>
        </div>
        {relatedLogs.length === 0 ? (
          <div className="px-4 py-5 text-xs text-[#64748B] dark:text-slate-400">
            No hay movimientos registrados para este usuario en la auditoría reciente.
          </div>
        ) : (
          relatedLogs.map((log) => (
            <button
              key={log.id}
              type="button"
              onClick={() => onOpenAuditItem(log.id)}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-[13.5px] font-bold text-[#0B1A2D] dark:text-white break-words">
                  {log.action}
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-400 break-words">
                  {log.target} · {formatSpanishDateTime(log.timestamp)}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
            </button>
          ))
        )}
      </section>
    </div>
  );
};

/* ============================================================================
   2. PLATFORM INCIDENTS (/superadmin/incidencias)
   ============================================================================ */

export const HqIncidentsListPage: React.FC<{
  incidents: HqPlatformIncident[];
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: 'all' | HqIncidentStatus;
  severityFilter: 'all' | HqIncidentSeverity;
  onClearFilters: () => void;
  onOpenFilters: () => void;
  onOpenIncident: (id: string) => void;
}> = ({
  incidents,
  search,
  onSearchChange,
  statusFilter,
  severityFilter,
  onClearFilters,
  onOpenFilters,
  onOpenIncident,
}) => {
  const q = search.trim().toLowerCase();
  const filtered = incidents.filter((inc) => {
    if (statusFilter !== 'all' && inc.status !== statusFilter) return false;
    if (severityFilter !== 'all' && inc.severity !== severityFilter) return false;
    if (!q) return true;
    return (
      inc.title.toLowerCase().includes(q) ||
      inc.summary.toLowerCase().includes(q) ||
      inc.categoryLabel.toLowerCase().includes(q) ||
      inc.affectedLabel.toLowerCase().includes(q)
    );
  });

  const openCount = incidents.filter((i) => i.status === 'open').length;
  const reviewCount = incidents.filter((i) => i.status === 'in_review').length;
  const resolvedCount = incidents.filter((i) => i.status === 'resolved').length;
  const activeFilters = (statusFilter !== 'all' ? 1 : 0) + (severityFilter !== 'all' ? 1 : 0);

  return (
    <div className="space-y-5">
      <HqCollapsibleTitle
        eyebrow="Plataforma · Seguimiento operativo"
        title="Incidencias"
      />

      <HqKPIStrip
        items={[
          {
            id: 'open',
            label: 'Abiertas',
            value: openCount,
            hint: 'Por atender',
            icon: AlertCircle,
          },
          {
            id: 'review',
            label: 'En revisión',
            value: reviewCount,
            hint: 'En curso',
            icon: Clock,
          },
          {
            id: 'resolved',
            label: 'Resueltas',
            value: resolvedCount,
            hint: 'Cerradas',
            icon: CheckCircle2,
          },
        ]}
      />

      <HqSearchFilterRow
        searchValue={search}
        onSearchChange={onSearchChange}
        placeholder="Buscar incidencia o cliente..."
        onOpenFilters={onOpenFilters}
        activeFiltersCount={activeFilters}
      />

      {activeFilters > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {statusFilter !== 'all' && (
            <span className={getIncidentStatusBadgeClass(statusFilter)}>
              Estado: {formatIncidentStatus(statusFilter)}
            </span>
          )}
          {severityFilter !== 'all' && (
            <span className={getSeverityBadgeClass(severityFilter)}>
              Prioridad: {formatIncidentSeverity(severityFilter)}
            </span>
          )}
          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs font-bold text-[#0B1A2D] dark:text-[#B7F229] hover:underline cursor-pointer"
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className={`${HQ_CARD_CLASS} p-8 text-center space-y-1.5`}>
          <p className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            Sin incidencias en esta vista
          </p>
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Prueba a limpiar los filtros para revisar todos los avisos derivados.
          </p>
        </div>
      ) : (
        <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Incidencias de plataforma">
          {filtered.map((inc) => (
            <button
              key={inc.id}
              type="button"
              onClick={() => onOpenIncident(inc.id)}
              className="w-full px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[#F5F7F8] dark:hover:bg-[#132A45] transition cursor-pointer"
            >
              <div
                aria-hidden="true"
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${
                  inc.severity === 'high'
                    ? 'bg-rose-500/12 border-rose-500/25 text-rose-700 dark:text-rose-300'
                    : inc.severity === 'medium'
                      ? 'bg-amber-500/12 border-amber-500/25 text-amber-700 dark:text-amber-300'
                      : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#64748B] dark:text-slate-300'
                }`}
              >
                {inc.status === 'resolved' ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <AlertTriangle className="w-5 h-5" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[14.5px] font-extrabold text-[#0B1A2D] dark:text-white break-words">
                    {inc.title}
                  </span>
                  <span className={getIncidentStatusBadgeClass(inc.status)}>{inc.statusLabel}</span>
                  <span className={getSeverityBadgeClass(inc.severity)}>
                    Prioridad {inc.severityLabel.toLowerCase()}
                  </span>
                </div>
                <p className="text-xs text-[#64748B] dark:text-slate-300 leading-snug line-clamp-2">
                  {inc.summary}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                  <span>{inc.categoryLabel}</span>
                  <span>{inc.affectedLabel}</span>
                  <span>{formatSpanishDate(inc.detectedAt)}</span>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-slate-400 shrink-0" />
            </button>
          ))}
        </section>
      )}
    </div>
  );
};

export const HqIncidentsFiltersPage: React.FC<{
  statusFilter: 'all' | HqIncidentStatus;
  severityFilter: 'all' | HqIncidentSeverity;
  onBack: () => void;
  onApply: (next: {
    statusFilter: 'all' | HqIncidentStatus;
    severityFilter: 'all' | HqIncidentSeverity;
  }) => void;
  onClear: () => void;
}> = ({ statusFilter, severityFilter, onBack, onApply }) => {
  const [draftStatus, setDraftStatus] = useState(statusFilter);
  const [draftSeverity, setDraftSeverity] = useState(severityFilter);

  return (
    <HqFilterFormPage
      eyebrow="Incidencias · Plataforma"
      onBack={onBack}
      onApply={() => onApply({ statusFilter: draftStatus, severityFilter: draftSeverity })}
      canClear={draftStatus !== 'all' || draftSeverity !== 'all'}
      onClear={() => {
        setDraftStatus('all');
        setDraftSeverity('all');
      }}
    >
      <HqFilterOptionGrid
        label="Estado"
        value={draftStatus}
        onChange={setDraftStatus}
        columnsClass="grid-cols-1 sm:grid-cols-2"
        options={[
          { value: 'all', label: 'Todos' },
          { value: 'open', label: 'Abierta' },
          { value: 'in_review', label: 'En revisión' },
          { value: 'resolved', label: 'Resuelta' },
        ]}
      />

      <HqFilterOptionGrid
        label="Prioridad"
        value={draftSeverity}
        onChange={setDraftSeverity}
        columnsClass="grid-cols-1 sm:grid-cols-2"
        options={[
          { value: 'all', label: 'Todas' },
          { value: 'high', label: 'Alta' },
          { value: 'medium', label: 'Media' },
          { value: 'low', label: 'Baja' },
        ]}
      />
    </HqFilterFormPage>
  );
};

export const HqIncidentDetailPage: React.FC<{
  incident: HqPlatformIncident;
  onBack: () => void;
  onOpenTarget: () => void;
  onChangeStatus: (nextStatus: HqIncidentStatus) => void;
  onCopyDetail: () => void;
}> = ({ incident, onBack, onOpenTarget, onChangeStatus, onCopyDetail }) => {
  useHqScrollReset(`incident-detail-${incident.id}`);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <HqDetailHeader
        title={incident.title}
        compactTitle={incident.categoryLabel}
        icon={incident.status === 'resolved' ? CheckCircle2 : AlertTriangle}
        onBack={onBack}
        stickyBadge={
          <span className={getIncidentStatusBadgeClass(incident.status)}>{incident.statusLabel}</span>
        }
        primaryMeta={
          <>
            <span className={getIncidentStatusBadgeClass(incident.status)}>{incident.statusLabel}</span>
            <span className={getSeverityBadgeClass(incident.severity)}>
              Prioridad {incident.severityLabel.toLowerCase()}
            </span>
            <span>{incident.categoryLabel}</span>
          </>
        }
        secondaryMeta={
          <span>
            {incident.affectedLabel} · Detectada el {formatSpanishDate(incident.detectedAt)}
          </span>
        }
        actions={[
          {
            id: 'open-target',
            label: incident.targetLabel,
            icon: ExternalLink,
            variant: 'primary',
            onClick: onOpenTarget,
          },
        ]}
        menuItems={[
          {
            id: 'copy-incident',
            label: 'Copiar detalle',
            icon: Copy,
            onClick: onCopyDetail,
          },
          ...(incident.status !== 'in_review'
            ? [
                {
                  id: 'mark-review',
                  label: 'Marcar en revisión',
                  icon: Clock,
                  dividerBefore: true,
                  onClick: () => onChangeStatus('in_review'),
                },
              ]
            : []),
          {
            id: 'toggle-resolved',
            label: incident.status === 'resolved' ? 'Reabrir incidencia' : 'Marcar como resuelta',
            icon: incident.status === 'resolved' ? AlertCircle : CheckCircle2,
            onClick: () => onChangeStatus(incident.status === 'resolved' ? 'open' : 'resolved'),
          },
        ]}
      />

      {/* Estado rápido */}
      <section className={`${HQ_CARD_CLASS} p-4 space-y-3`}>
        <div className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
          Actualizar estado de seguimiento
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(['open', 'in_review', 'resolved'] as HqIncidentStatus[]).map((st) => {
            const active = incident.status === st;
            return (
              <button
                key={st}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeStatus(st)}
                className={`min-h-[42px] px-3 py-2 rounded-full border text-xs font-bold cursor-pointer transition ${
                  active
                    ? 'bg-[#0B1A2D] border-[#0B1A2D] text-[#FFFFFF] dark:bg-[#1A314D] dark:border-[#64748B]'
                    : 'bg-[#F5F7F8] dark:bg-[#071220] border-[#E5E7EB] dark:border-[#1A314D] text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45]'
                }`}
              >
                {formatIncidentStatus(st)}
              </button>
            );
          })}
        </div>
      </section>

      <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Diagnóstico">
        <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
          <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">Diagnóstico</h2>
        </div>
        <HqInfoRow label="Categoría" value={incident.categoryLabel} />
        <HqInfoRow label="Prioridad" value={incident.severityLabel} />
        <HqInfoRow label="Recurso afectado" value={incident.affectedLabel} />
        <HqInfoRow label="Fecha detectada" value={formatSpanishDate(incident.detectedAt)} />
        <div className="px-4 py-3 space-y-1">
          <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400 block">
            Detalle
          </span>
          <p className="text-[13.5px] font-medium text-[#0B1A2D] dark:text-white leading-relaxed">
            {incident.details}
          </p>
        </div>
      </section>

      <section className={HQ_DIVIDER_LIST_CLASS} aria-label="Pasos recomendados">
        <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-[#1A314D]">
          <h2 className="text-sm font-extrabold text-[#0B1A2D] dark:text-white">
            Pasos recomendados
          </h2>
        </div>
        <div className="px-4 py-3.5">
          <ol className="space-y-1.5 text-[13.5px] text-[#0B1A2D] dark:text-slate-200 list-decimal pl-5 leading-relaxed">
            {incident.recommendedSteps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
   3. VIEW SWITCH CONTEXT SHEET (Panel club activo / Modo jugador)
      Makes entity context, return instructions, and audit logging explicit.
   ============================================================================ */

export const HqViewSwitchSheet: React.FC<{
  mode: 'club_admin' | 'player_mode' | null;
  tenants: Tenant[];
  defaultTenantId: string;
  onClose: () => void;
  onConfirm: (tenant: Tenant, mode: 'club_admin' | 'player_mode') => void;
}> = ({ mode, tenants, defaultTenantId, onClose, onConfirm }) => {
  const [selectedId, setSelectedId] = useState(defaultTenantId || tenants[0]?.id || '');

  useEffect(() => {
    if (mode) {
      setSelectedId(defaultTenantId || tenants[0]?.id || '');
    }
  }, [mode, defaultTenantId, tenants]);

  const currentSelection =
    tenants.find((t) => t.id === selectedId) ||
    tenants.find((t) => t.id === defaultTenantId) ||
    tenants[0];

  if (!mode || !currentSelection) return null;

  const isClubAdmin = mode === 'club_admin';
  const title = isClubAdmin ? 'Entrar a Panel club activo' : 'Entrar a Modo jugador';

  return (
    <HqTaskSheet
      isOpen={Boolean(mode)}
      onClose={onClose}
      title={title}
      subtitle="Se registrará el cambio de vista en la Auditoría de plataforma"
    >
      <div className="space-y-4">
        {/* Selected entity summary */}
        <div className={`${HQ_CARD_CLASS} p-4 bg-[#F5F7F8] dark:bg-[#071220] space-y-2`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0B1A2D] dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-center shrink-0">
              {isClubAdmin ? (
                <Building2 className="w-5 h-5 text-[#B7F229]" />
              ) : (
                <User className="w-5 h-5 text-[#B7F229]" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[#0B1A2D] dark:text-white break-words">
                {currentSelection.name}
              </div>
              <div className="text-xs text-[#64748B] dark:text-slate-400">
                {formatTenantType(currentSelection.type)} · {currentSelection.city}
              </div>
            </div>
          </div>
          {currentSelection.domains[0]?.hostname && (
            <div className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 pt-1 border-t border-[#E5E7EB] dark:border-[#1A314D]">
              Dominio principal: {currentSelection.domains[0].hostname}
            </div>
          )}
        </div>

        {/* Allow picking exact client entity */}
        <div>
          <label htmlFor="hq-view-switch-tenant" className={HQ_FORM_LABEL_CLASS}>
            Entidad que vas a visualizar
          </label>
          <select
            id="hq-view-switch-tenant"
            value={currentSelection.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className={HQ_INPUT_CLASS}
          >
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} · {formatTenantType(t.type)}
              </option>
            ))}
          </select>
        </div>

        {/* Clear return instructions */}
        <div className="p-3.5 rounded-[16px] bg-white dark:bg-[#0E2239] border border-[#E5E7EB] dark:border-[#1A314D] space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0B1A2D] dark:text-white">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cómo volver a superadministrador</span>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
            Para regresar a <strong>Setmio HQ</strong>, abre el enlace directo{' '}
            <strong>/superadmin</strong> en tu navegador o usa la opción de volver al panel de
            superadministrador desde el selector de cuenta. Al regresar, quedará registrado en{' '}
            <strong>Auditoría</strong>.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button type="button" onClick={onClose} className={HQ_BTN_SECONDARY}>
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onConfirm(currentSelection, mode)}
            className={HQ_BTN_PRIMARY}
          >
            <span>{isClubAdmin ? 'Abrir panel' : 'Abrir modo jugador'}</span>
          </button>
        </div>
      </div>
    </HqTaskSheet>
  );
};
