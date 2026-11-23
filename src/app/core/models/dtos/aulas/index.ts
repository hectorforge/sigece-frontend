import { Nivel } from '../../enums';

/** Datos de entrada para registrar o actualizar un aula. */
export interface AulaRequestDto {
  nivel: Nivel;
  grado: string;
  seccion: string;
  anioEscolar?: number;
  tutorId?: number | null;
}

/** Datos de salida con la información de un aula y su tutor asignado. */
export interface AulaResponseDto {
  id: number;
  nivel: Nivel;
  grado: string;
  seccion: string;
  anioEscolar: number;
  tutorId: number | null;
  tutorNombreCompleto: string | null;
  tutorDni: string | null;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Criterios de búsqueda y paginación para listar aulas. */
export interface AulaFiltroRequestDto {
  termino?: string;
  nivel?: Nivel | '';
  grado?: string;
  seccion?: string;
  anioEscolar?: number;
  tutorId?: number;
  soloSinTutor?: boolean;
  activo?: boolean;
  page?: number;
  size?: number;
}

/** Datos de entrada para asignar un docente tutor a un aula. */
export interface AsignarTutorRequestDto {
  tutorId: number;
}
