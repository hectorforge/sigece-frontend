import { RolNombre } from '../../enums';

/** Datos de entrada para registrar un nuevo usuario. */
export interface UsuarioRegistroRequestDto {
  nombres: string;
  apellidos: string;
  dni: string;
  correo: string;
  username: string;
  password: string;
  telefono: string | null;
  roleId: number;
}

/** Datos de entrada para actualizar los datos de un usuario. */
export interface UsuarioRequestDto {
  nombres: string;
  apellidos: string;
  correo: string;
  telefono: string | null;
  roleId: number;
  activo: boolean;
}

/** Datos de salida con la información de un usuario para su mantenimiento. */
export interface UsuarioMantenimientoResponseDto {
  id: number;
  nombres: string;
  apellidos: string;
  dni: string;
  correo: string;
  username: string;
  telefono: string | null;
  rol: RolResponseDto;
  activo: boolean;
  ultimoAcceso: string | null;
  intentosFallidos?: number;
  debeCambiarPassword: boolean;
  createdAt: string;
}

/** Datos resumidos de un usuario para listados y referencias. */
export interface UsuarioResumenResponseDto {
  id: number;
  nombreCompleto: string;
  username: string;
  rol: RolNombre;
  casosActivosAsignados: number;
}

/** Criterios de búsqueda y paginación para listar usuarios. */
export interface UsuarioFiltroRequestDto {
  termino?: string;
  roleId?: number;
  activo?: boolean;
  page?: number;
  size?: number;
}

/** Datos de salida con la información de un rol. */
export interface RolResponseDto {
  id: number;
  nombre: RolNombre;
  descripcion: string;
}
