import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { RolNombre } from './core/models/enums';

const ROL_ADMIN: RolNombre[] = ['ROLE_ADMINISTRADOR'];
const ADMIN_Y_TUTOR: RolNombre[] = ['ROLE_ADMINISTRADOR', 'ROLE_TUTOR'];
const TODOS_LOS_ROLES: RolNombre[] = ['ROLE_ADMINISTRADOR', 'ROLE_TUTOR', 'ROLE_PSICOLOGO'];

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
    data: { titulo: 'Iniciar Sesión' },
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'incidencias' },

      {
        path: 'incidencias',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/incidencias/incidencia-list/incidencia-list').then((m) => m.IncidenciaList),
        data: { titulo: 'Bandeja de Incidencias', roles: TODOS_LOS_ROLES },
      },
      {
        path: 'incidencias/nueva',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/incidencias/incidencia-form/incidencia-form').then((m) => m.IncidenciaForm),
        data: { titulo: 'Registrar Incidencia', roles: ['ROLE_TUTOR'] },
      },
      {
        path: 'incidencias/:id',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/incidencias/incidencia-detalle/incidencia-detalle').then((m) => m.IncidenciaDetalle),
        data: { titulo: 'Expediente del Caso', roles: TODOS_LOS_ROLES },
      },
      {
        path: 'notificaciones',
        canActivate: [roleGuard],
        loadComponent: () =>
          import('./features/notificaciones/notificaciones-list/notificaciones-list').then((m) => m.NotificacionesList),
        data: { titulo: 'Notificaciones', roles: TODOS_LOS_ROLES },
      },

      {
        path: 'estudiantes',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/estudiantes/estudiante-list/estudiante-list').then((m) => m.EstudianteList),
        data: { titulo: 'Padrón de Estudiantes', roles: ADMIN_Y_TUTOR },
      },
      {
        path: 'estudiantes/:id',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/estudiantes/estudiante-perfil/estudiante-perfil').then((m) => m.EstudiantePerfil),
        data: { titulo: 'Ficha del Estudiante', roles: ADMIN_Y_TUTOR },
      },
      {
        path: 'apoderados',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/apoderados/apoderado-list/apoderado-list').then((m) => m.ApoderadoList),
        data: { titulo: 'Directorio de Apoderados', roles: ADMIN_Y_TUTOR },
      },

      {
        path: 'derivaciones',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/derivaciones/derivacion-list/derivacion-list').then((m) => m.DerivacionList),
        data: { titulo: 'Derivaciones SíSeVe', roles: ROL_ADMIN },
      },
      {
        path: 'dashboard',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/dashboard/dashboard/dashboard').then((m) => m.Dashboard),
        data: { titulo: 'Panel de Indicadores', roles: ROL_ADMIN },
      },

      {
        path: 'admin/usuarios',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/usuarios/usuario-list/usuario-list').then((m) => m.UsuarioList),
        data: { titulo: 'Gestión de Usuarios y Roles', roles: ROL_ADMIN },
      },
      {
        path: 'admin/tipos-incidencia',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/tipos-incidencia/tipo-incidencia-list/tipo-incidencia-list').then((m) => m.TipoIncidenciaList),
        data: { titulo: 'Catálogo de Tipologías', roles: ROL_ADMIN },
      },
      {
        path: 'admin/tutor-aulas',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/aula/aula-list/aula-list').then((m) => m.AulaList),
        data: { titulo: 'Asignación de Aulas a Tutores', roles: ROL_ADMIN },
      },

      {
        path: 'perfil',
        loadComponent: () => import('./features/perfil/perfil').then((m) => m.Perfil),
        data: { titulo: 'Mi Perfil' },
      },
      {
        path: '403',
        loadComponent: () => import('./shared/forbidden/forbidden').then((m) => m.Forbidden),
        data: { titulo: 'Acceso Denegado' },
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
