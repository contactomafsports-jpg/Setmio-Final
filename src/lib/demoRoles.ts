import type { MainView } from '../context/AppContext';
import type { UserRole } from '../types/database';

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
  active: boolean;
}

export function getDemoRoleOptions(params: {
  activeDemoAccount: DemoAccountId;
  currentUserRole: UserRole;
  currentView: MainView;
  isWhiteLabelPlayerPreview: boolean;
}): DemoRoleOption[] {
  const { activeDemoAccount, currentUserRole, currentView, isWhiteLabelPlayerPreview } = params;
  const isReceptionRole = currentUserRole === 'RECEPTION' || currentUserRole === 'STAFF';

  if (activeDemoAccount === 'club') {
    return [
      {
        id: 'club-admin',
        label: 'Administrador',
        subRole: 'admin',
        brand: 'Setmio',
        active: currentView === 'admin' && !isReceptionRole,
      },
      {
        id: 'club-reception',
        label: 'Recepción',
        subRole: 'reception',
        brand: 'Setmio',
        active: currentView === 'admin' && isReceptionRole,
      },
      {
        id: 'club-coach',
        label: 'Profesor',
        subRole: 'coach',
        brand: 'Setmio',
        active: currentView === 'coach',
      },
      {
        id: 'club-player',
        label: 'Jugador de club',
        subRole: 'player',
        brand: 'Marca blanca',
        active: currentView === 'player',
      },
    ];
  }

  if (activeDemoAccount === 'academy') {
    return [
      {
        id: 'academy-admin',
        label: 'Administración de escuela',
        subRole: 'admin',
        brand: 'Setmio',
        active: currentView === 'admin',
      },
      {
        id: 'academy-student',
        label: 'Alumno',
        subRole: 'student',
        brand: 'Marca blanca',
        active: currentView === 'player',
      },
    ];
  }

  if (activeDemoAccount === 'coach') {
    return [
      {
        id: 'coach-panel',
        label: 'Panel de profesor',
        subRole: 'coach',
        brand: 'Setmio',
        active: currentView === 'coach',
      },
      {
        id: 'coach-player',
        label: 'Jugador',
        subRole: 'player',
        brand: 'Setmio',
        active: currentView === 'player' && !isWhiteLabelPlayerPreview,
      },
      {
        id: 'coach-student',
        label: 'Alumno',
        subRole: 'student',
        brand: 'Marca blanca',
        active: currentView === 'player' && isWhiteLabelPlayerPreview,
      },
    ];
  }

  // Atleta Pro, Organizador y Setmio Player solo operan con su propio rol.
  return [];
}
