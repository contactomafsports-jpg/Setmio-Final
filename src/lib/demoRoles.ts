import type { MainView } from '../context/AppContext';
import type { UserRole } from '../types/database';
import { adminT } from './adminI18n';

export type DemoAccountId =
  | 'club'
  | 'academy'
  | 'coach'
  | 'pro_athlete'
  | 'organizer'
  | 'setmio_player';

export interface DemoRoleOption {
  id: string;
  label: string;
  subRole: string;
  brand: 'Setmio' | 'Marca blanca';
  brandLabel: string;
  active: boolean;
}

export function getDemoRoleOptions(params: {
  activeDemoAccount: DemoAccountId;
  currentUserRole: UserRole;
  currentView: MainView;
  isWhiteLabelPlayerPreview: boolean;
  language?: string | null;
}): DemoRoleOption[] {
  const {
    activeDemoAccount,
    currentUserRole,
    currentView,
    isWhiteLabelPlayerPreview,
    language,
  } = params;
  const isReceptionRole = currentUserRole === 'RECEPTION' || currentUserRole === 'STAFF';
  const whiteLabelText = language
    ? adminT(language, 'demoRole.whiteLabel', undefined, 'Marca blanca')
    : 'Marca blanca';
  const roleLabel = (id: string, fallback: string) =>
    language ? adminT(language, `demoRole.${id}`, undefined, fallback) : fallback;

  if (activeDemoAccount === 'club') {
    return [
      {
        id: 'club-admin',
        label: roleLabel('club-admin', 'Administrador'),
        subRole: 'admin',
        brand: 'Setmio',
        brandLabel: 'Setmio',
        active: currentView === 'admin' && !isReceptionRole,
      },
      {
        id: 'club-reception',
        label: roleLabel('club-reception', 'Recepción'),
        subRole: 'reception',
        brand: 'Setmio',
        brandLabel: 'Setmio',
        active: currentView === 'admin' && isReceptionRole,
      },
      {
        id: 'club-coach',
        label: roleLabel('club-coach', 'Profesor'),
        subRole: 'coach',
        brand: 'Setmio',
        brandLabel: 'Setmio',
        active: currentView === 'coach',
      },
      {
        id: 'club-player',
        label: roleLabel('club-player', 'Jugador de club'),
        subRole: 'player',
        brand: 'Marca blanca',
        brandLabel: whiteLabelText,
        active: currentView === 'player',
      },
    ];
  }

  if (activeDemoAccount === 'academy') {
    return [
      {
        id: 'academy-admin',
        label: roleLabel('academy-admin', 'Administración de escuela'),
        subRole: 'admin',
        brand: 'Setmio',
        brandLabel: 'Setmio',
        active: currentView === 'admin',
      },
      {
        id: 'academy-student',
        label: roleLabel('academy-student', 'Alumno'),
        subRole: 'student',
        brand: 'Marca blanca',
        brandLabel: whiteLabelText,
        active: currentView === 'player',
      },
    ];
  }

  if (activeDemoAccount === 'coach') {
    return [
      {
        id: 'coach-panel',
        label: roleLabel('coach-panel', 'Panel de profesor'),
        subRole: 'coach',
        brand: 'Setmio',
        brandLabel: 'Setmio',
        active: currentView === 'coach',
      },
      {
        id: 'coach-player',
        label: roleLabel('coach-player', 'Jugador'),
        subRole: 'player',
        brand: 'Setmio',
        brandLabel: 'Setmio',
        active: currentView === 'player' && !isWhiteLabelPlayerPreview,
      },
      {
        id: 'coach-student',
        label: roleLabel('coach-student', 'Alumno'),
        subRole: 'student',
        brand: 'Marca blanca',
        brandLabel: whiteLabelText,
        active: currentView === 'player' && isWhiteLabelPlayerPreview,
      },
    ];
  }

  // Atleta Pro, Organizador y Setmio Player solo operan con su propio rol.
  return [];
}
