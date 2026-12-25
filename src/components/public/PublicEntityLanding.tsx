import React from 'react';
import { useApp } from '../../context/AppContext';
import { HomeView } from './HomeView';
import { CoachPublicView } from './CoachPublicView';
import { AcademyPublicLanding } from './AcademyPublicLanding';
import { ProPlayerPublicView } from './ProPlayerPublicView';
import { OrganizerPublicView } from './OrganizerPublicView';
import { ShopView } from './ShopView';

/**
 * Plantilla Pública Adaptativa (/p/[slug] o Web Pública de Tenant)
 * Adapta dinámicamente los bloques y contenido según la entidad activa:
 * - COACH: Perfil profesional personal con clases, bonos, reserva de clase, sin tienda ni monedero.
 * - ACADEMY: Escuela formativa con programas, grupos, horarios y monitores, sin pistas ni tienda.
 * - PRO_PLAYER: Web oficial con temporada, resultados, patrocinadores y equipo.
 * - TOURNAMENT_ORGANIZER: Web oficial del circuito con eventos, inscripciones y patrocinadores.
 * - PADEL_CLUB: Web del club con reserva de pistas en tiempo real, partidos, escuela y torneos.
 */
export const PublicEntityLanding: React.FC = () => {
  const { currentTenant } = useApp();

  switch (currentTenant.type) {
    case 'COACH':
      return <CoachPublicView />;
    case 'ACADEMY':
      return <AcademyPublicLanding />;
    case 'PRO_PLAYER':
      return <ProPlayerPublicView />;
    case 'ONLINE_STORE':
      return <ShopView />;
    case 'TOURNAMENT_ORGANIZER':
      return <OrganizerPublicView />;
    case 'PADEL_CLUB':
    default:
      return <HomeView />;
  }
};
