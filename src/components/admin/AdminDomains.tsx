import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TenantDomain } from '../../types/database';
import {
  Globe,
  Copy,
  ExternalLink,
  CheckCircle2,
  Clock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Settings2,
  Trash2,
  Check,
  Star,
} from 'lucide-react';
import { AdminSectionHeader } from './AdminSectionHeader';
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_FORM_HELPER_CLASS,
  ADMIN_FORM_LABEL_CLASS,
  ADMIN_INPUT_CLASS,
  AdminTaskSheet,
} from './AdminUI';

export const AdminDomains: React.FC = () => {
  const { currentTenant, updateCurrentTenant, triggerDemoToast, setCurrentView } = useApp();

  const [newHostname, setNewHostname] = useState('');
  const [isAddDomainModalOpen, setIsAddDomainModalOpen] = useState(false);
  const [configuringDomainId, setConfiguringDomainId] = useState<string | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    triggerDemoToast('Copiado', `"${text}" copiado al portapapeles.`, 'info');
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleAddCustomDomain = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newHostname.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (!clean || !clean.includes('.')) {
      triggerDemoToast('Dominio no válido', 'Introduce un dominio válido como padelsanmateo.es', 'warning');
      return;
    }

    if (currentTenant.domains.some((d) => d.hostname.toLowerCase() === clean)) {
      triggerDemoToast('Dominio duplicado', `"${clean}" ya está registrado en este club.`, 'warning');
      return;
    }

    const newDomain: TenantDomain = {
      id: `dom-${Date.now()}`,
      tenantId: currentTenant.id,
      hostname: clean,
      isPrimary: false,
      isCustom: true,
      status: 'pending_verification',
      dnsExpected: {
        type: 'CNAME',
        name: clean.startsWith('www.') ? 'www' : '@',
        value: 'cname.vercel-dns.com',
        ttl: 3600,
      },
      sslActive: false,
    };

    updateCurrentTenant({
      domains: [...currentTenant.domains, newDomain],
    });

    setNewHostname('');
    setIsAddDomainModalOpen(false);
    setConfiguringDomainId(newDomain.id);
    triggerDemoToast(
      'Dominio añadido',
      `Configura el registro CNAME para "${clean}" y pulsa Verificar.`,
      'success'
    );
  };

  const handleVerifyDomain = (domainId: string) => {
    setVerifyingId(domainId);
    setTimeout(() => {
      setVerifyingId(null);
      const updated = currentTenant.domains.map((d) =>
        d.id === domainId
          ? {
              ...d,
              status: 'active' as const,
              sslActive: true,
              dnsVerifiedAt: new Date().toISOString(),
            }
          : d
      );
      updateCurrentTenant({ domains: updated });
      triggerDemoToast(
        'DNS y SSL verificados',
        'El dominio está conectado y protegido con certificado SSL automático.',
        'success'
      );
    }, 1000);
  };

  const handleSetPrimary = (domainId: string) => {
    const updated = currentTenant.domains.map((d) => ({
      ...d,
      isPrimary: d.id === domainId,
    }));
    updateCurrentTenant({ domains: updated });
    triggerDemoToast('Dominio principal actualizado', 'Las peticiones se dirigirán a este dominio.', 'success');
  };

  const handleDeleteDomain = (dom: TenantDomain) => {
    if (dom.isPrimary || !dom.isCustom) {
      triggerDemoToast(
        'Acción no permitida',
        'No puedes eliminar el dominio principal activo del club.',
        'warning'
      );
      return;
    }
    const updated = currentTenant.domains.filter((d) => d.id !== dom.id);
    updateCurrentTenant({ domains: updated });
    if (configuringDomainId === dom.id) {
      setConfiguringDomainId(null);
    }
    triggerDemoToast('Dominio eliminado', `Se ha desconectado "${dom.hostname}".`, 'info');
  };

  const primaryDomain = currentTenant.domains.find((d) => d.isPrimary) || currentTenant.domains[0];
  const baseUrl = `https://${primaryDomain?.hostname || `${currentTenant.slug || 'club'}.es`}`;
  const selectedDnsDomain =
    currentTenant.domains.find((d) => d.id === configuringDomainId) ||
    currentTenant.domains.find((d) => d.isCustom) ||
    primaryDomain;

  const dnsRecords = [
    {
      id: 'cname-root',
      type: selectedDnsDomain?.dnsExpected?.type || 'CNAME',
      host: selectedDnsDomain?.dnsExpected?.name || '@',
      value: selectedDnsDomain?.dnsExpected?.value || 'cname.vercel-dns.com',
      ttl: String(selectedDnsDomain?.dnsExpected?.ttl || 3600),
      status: selectedDnsDomain?.status === 'active' ? 'Verificado' : 'Pendiente',
    },
    {
      id: 'cname-www',
      type: 'CNAME',
      host: 'www',
      value: 'cname.vercel-dns.com',
      ttl: '3600',
      status: selectedDnsDomain?.status === 'active' ? 'Verificado' : 'Opcional',
    },
  ];

  const accessEndpoints = [
    {
      id: 'web',
      label: 'Web Pública',
      url: baseUrl,
      icon: Globe,
      onOpen: () => setCurrentView('public'),
      openTitle: 'Abrir Web Pública',
    },
    {
      id: 'app',
      label: 'App Jugador (PWA)',
      url: `${baseUrl}/app`,
      icon: Smartphone,
      onOpen: () => setCurrentView('player'),
      openTitle: 'Abrir App Jugador',
    },
    {
      id: 'gestion',
      label: 'Gestión Privada',
      url: `${baseUrl}/gestion`,
      icon: ShieldCheck,
      onOpen: () => triggerDemoToast('Panel activo', 'Ya estás dentro del entorno de gestión.', 'info'),
      openTitle: 'Entorno de Gestión',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-24 sm:pb-16 space-y-5 font-sans text-[#0B1A2D] dark:text-slate-100 antialiased animate-in fade-in duration-150">
      {/* =====================================================================
          1. CABECERA LIMPIA + ICONO "+" + SELECTOR DE SEDE UNIFICADO
          ===================================================================== */}
      <AdminSectionHeader
        title="Mi web y dominio"
        showVenueChip={false}
        rightSlot={
          <button
            type="button"
            onClick={() => setIsAddDomainModalOpen(true)}
            className="w-12 h-12 min-w-[48px] min-h-[48px] rounded-full bg-[#B7F229] hover:brightness-95 text-[#0B1A2D] inline-flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer active:scale-95"
            title="Añadir dominio personalizado"
            aria-label="Añadir dominio personalizado"
          >
            <Plus className="w-[22px] h-[22px] stroke-[2.5]" />
          </button>
        }
      />

      {/* =====================================================================
          2. LISTADO DE DOMINIOS ACTIVOS Y SSL (SIN CONTENEDORES DOBLES)
          ===================================================================== */}
      <section className={`${ADMIN_CARD_CLASS} shadow-2xs overflow-hidden`}>
        <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
              Dominios Conectados
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
              Estado de verificación DNS y certificado SSL automático.
            </p>
          </div>
          <span className="text-xs tabular-nums font-bold text-[#64748B] dark:text-slate-400 shrink-0 whitespace-nowrap">
            {currentTenant.domains.length}{' '}{currentTenant.domains.length === 1 ? 'dominio' : 'dominios'}
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-[#1A314D]">
          {currentTenant.domains.map((dom) => {
            const isVerified = dom.status === 'active';
            const isChecking = verifyingId === dom.id;
            const isSelectedForDns = configuringDomainId === dom.id;

            return (
              <div
                key={dom.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-slate-50/70 dark:hover:bg-[#132A45]/40 transition"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Globe className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                    <span className="font-mono font-bold text-sm text-[#0B1A2D] dark:text-white truncate">
                      {dom.hostname}
                    </span>

                    {dom.isPrimary && (
                      <span className="px-2 py-0.5 rounded-full bg-[#0B1A2D] text-white dark:bg-white dark:text-[#0B1A2D] text-[10px] font-bold">
                        Principal
                      </span>
                    )}

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        isVerified
                          ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 border-[#B7F229]/50 text-[#0B1A2D] dark:text-[#B7F229]'
                          : 'bg-[#8B5CF6]/12 dark:bg-[#8B5CF6]/20 text-[#0B1A2D] dark:text-white border-[#8B5CF6]/30'
                      }`}
                    >
                      {isVerified ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Verificado · SSL</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3 h-3 text-[#8B5CF6]" />
                          <span>Pendiente DNS</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-500 dark:text-slate-400 pl-6">
                    {dom.isCustom ? 'Dominio propio' : 'Subdominio incluido'} · Enrutamiento TLS activo
                  </div>
                </div>

                {/* Acciones discretas, táctiles y alineadas */}
                <div className="flex items-center gap-1.5 sm:gap-2 pl-6 sm:pl-0 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfiguringDomainId(isSelectedForDns ? null : dom.id)}
                    className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition cursor-pointer active:scale-95 ${
                      isSelectedForDns
                        ? 'bg-[#0B1A2D] text-[#B7F229] border-[#0B1A2D] dark:bg-[#B7F229] dark:text-[#0B1A2D] dark:border-[#B7F229]'
                        : 'bg-slate-50 dark:bg-[#071220] border-slate-200 dark:border-[#1A314D] text-slate-700 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-white'
                    }`}
                    title="Configurar registros DNS"
                  >
                    <Settings2 className="w-3.5 h-3.5" />
                    <span>Configurar</span>
                  </button>

                  {!isVerified && (
                    <button
                      type="button"
                      onClick={() => handleVerifyDomain(dom.id)}
                      disabled={isChecking}
                      className="min-h-[38px] px-3.5 rounded-full bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:hover:brightness-95 dark:text-[#0B1A2D] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95 disabled:opacity-60"
                      title="Verificar DNS y emitir SSL"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
                      <span>{isChecking ? 'Verificando...' : 'Verificar'}</span>
                    </button>
                  )}

                  {!dom.isPrimary && isVerified && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(dom.id)}
                      className="min-h-[38px] px-3.5 rounded-full bg-slate-50 dark:bg-[#071220] border border-slate-200 dark:border-[#1A314D] text-slate-700 dark:text-slate-300 hover:text-[#0B1A2D] dark:hover:text-[#B7F229] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95"
                      title="Marcar como dominio principal"
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>Principal</span>
                    </button>
                  )}

                  {dom.isCustom && !dom.isPrimary && (
                    <button
                      type="button"
                      onClick={() => handleDeleteDomain(dom)}
                      className="w-10 h-10 rounded-full shrink-0 border border-transparent hover:border-[#E5E7EB] dark:hover:border-[#1A314D] hover:bg-slate-100 dark:hover:bg-[#132A45] text-[#64748B] hover:text-[#0B1A2D] dark:text-slate-400 dark:hover:text-white inline-flex items-center justify-center transition cursor-pointer active:scale-95"
                      title="Eliminar dominio"
                      aria-label={`Eliminar ${dom.hostname}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          3. REGISTROS DNS EN TABLA HORIZONTAL SIMPLIFICADA
          ===================================================================== */}
      <section className={`${ADMIN_CARD_CLASS} shadow-2xs overflow-hidden`}>
        <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1A314D] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
              Registros DNS
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
              Apunta estos registros en tu proveedor para{' '}
              <span className="font-mono font-semibold text-[#0B1A2D] dark:text-[#B7F229]">
                {selectedDnsDomain?.hostname}
              </span>
            </p>
          </div>
          <span className="text-[11px] tabular-nums text-[#64748B] dark:text-slate-400">
            Propagación habitual 5–15 min
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[540px]">
            <thead className="bg-[#F5F7F8] dark:bg-[#071220] border-b border-[#E5E7EB] dark:border-[#1A314D] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="py-3 px-5">Tipo</th>
                <th className="py-3 px-4">Nombre / Host</th>
                <th className="py-3 px-4">Valor Destino</th>
                <th className="py-3 px-4">TTL</th>
                <th className="py-3 px-5 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D] font-mono">
              {dnsRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/30 transition">
                  <td className="py-3.5 px-5 font-extrabold text-[#0B1A2D] dark:text-[#B7F229]">
                    {rec.type}
                  </td>
                  <td className="py-3.5 px-4 text-[#0B1A2D] dark:text-slate-200 font-semibold">
                    {rec.host}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="inline-flex items-center gap-2">
                      <span className="text-[#0B1A2D] dark:text-slate-300">{rec.value}</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(rec.value, rec.id)}
                        className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0 text-[#64748B] hover:text-[#0B1A2D] dark:hover:text-[#B7F229] hover:bg-[#F5F7F8] dark:hover:bg-[#071220] transition cursor-pointer"
                        title="Copiar valor DNS"
                        aria-label="Copiar valor DNS"
                      >
                        {copiedKey === rec.id ? (
                          <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{rec.ttl}</td>
                  <td className="py-3.5 px-5 text-right font-sans">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        rec.status === 'Verificado'
                          ? 'bg-[#B7F229]/25 dark:bg-[#B7F229]/15 text-[#0B1A2D] dark:text-[#B7F229]'
                          : 'bg-slate-100 dark:bg-[#071220] text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {rec.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* =====================================================================
          4. ENLACES DIRECTOS DEL CLUB (LISTA ÚNICA SIN CAJAS ANIDADAS)
          ===================================================================== */}
      <section className={`${ADMIN_CARD_CLASS} shadow-2xs overflow-hidden mb-8`}>
        <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-[#1A314D]">
          <h2 className="text-sm font-bold text-[#0B1A2D] dark:text-white">
            Direcciones Activas
          </h2>
          <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
            Accesos públicos y privados vinculados al dominio principal.
          </p>
        </div>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#1A314D]">
          {accessEndpoints.map((ep) => {
            const Icon = ep.icon;
            return (
              <div
                key={ep.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F5F7F8]/70 dark:hover:bg-[#132A45]/40 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 text-[#0B1A2D] dark:text-[#B7F229] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1A2D] dark:text-white">
                      {ep.label}
                    </div>
                    <div className="text-xs font-mono text-[#64748B] dark:text-slate-400 truncate">
                      {ep.url}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(ep.url, ep.id)}
                    className="min-h-[38px] px-3.5 rounded-full bg-[#F5F7F8] dark:bg-[#071220] border border-[#E5E7EB] dark:border-[#1A314D] text-xs font-bold text-[#0B1A2D] dark:text-slate-200 hover:bg-[#E5E7EB]/60 dark:hover:bg-[#132A45] inline-flex items-center gap-1.5 transition cursor-pointer active:scale-95"
                  >
                    {copiedKey === ep.id ? (
                      <Check className="w-3.5 h-3.5 text-[#0B1A2D] dark:text-[#B7F229]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden sm:inline">
                      {copiedKey === ep.id ? 'Copiado' : 'Copiar'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={ep.onOpen}
                    className="w-10 h-10 rounded-full shrink-0 bg-[#0B1A2D] hover:bg-[#132A45] text-white dark:bg-[#B7F229] dark:hover:brightness-95 dark:text-[#0B1A2D] inline-flex items-center justify-center transition cursor-pointer active:scale-95"
                    title={ep.openTitle}
                    aria-label={ep.openTitle}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          SHEET: AÑADIR DOMINIO PERSONALIZADO
          ===================================================================== */}
      <AdminTaskSheet
        isOpen={isAddDomainModalOpen}
        onClose={() => setIsAddDomainModalOpen(false)}
        title="Añadir Dominio Personalizado"
        subtitle="Conecta tu dominio propio con verificación CNAME y SSL automático"
        maxWidthClass="sm:max-w-md"
        footer={
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsAddDomainModalOpen(false)}
              className={ADMIN_BTN_SECONDARY}
            >
              Cancelar
            </button>
            <button type="submit" form="add-domain-form" className={ADMIN_BTN_PRIMARY}>
              Añadir Dominio
            </button>
          </div>
        }
      >
        <form id="add-domain-form" onSubmit={handleAddCustomDomain} className="space-y-4">
          <div>
            <label className={ADMIN_FORM_LABEL_CLASS}>
              Dominio o subdominio *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={newHostname}
              onChange={(e) => setNewHostname(e.target.value)}
              placeholder="padelsanmateo.es"
              className={`${ADMIN_INPUT_CLASS} font-mono`}
            />
            <p className={`${ADMIN_FORM_HELPER_CLASS} mt-1.5`}>
              Formato habitual: <code className="font-mono">padelsanmateo.es</code> o{' '}
              <code className="font-mono">reservas.miclub.com</code>
            </p>
          </div>
        </form>
      </AdminTaskSheet>
    </div>
  );
};

export default AdminDomains;
