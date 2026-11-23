import { Nivel } from '../../enums';
import { VinculoFamiliarResponseDto } from '../apoderados';
import { IncidenteResumenResponseDto } from '../incidentes';

/** Datos de entrada para registrar o actualizar un estudiante. */
export interface EstudianteRequestDto {
  codigoSiagie: string;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  aulaId: number;
}

/** Datos de salida con la información de un estudiante y su aula. */
export interface EstudianteResponseDto {
  id: number;
  codigoSiagie: string;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  aulaId: number;
  nivel: Nivel;
  grado: string;
  seccion: string;
  anioEscolar: number;
  activo: boolean;
  createdAt: string;
}

/** Datos de salida con el perfil completo de un estudiante. */
export interface EstudiantePerfilResponseDto {
  estudiante: EstudianteResponseDto;
  apoderados: VinculoFamiliarResponseDto[];
  totalIncidentesHistoricos: number;
  ultimosIncidentes: IncidenteResumenResponseDto[];
}

/** Datos resumidos de un estudiante para listados y autocompletado. */
export interface EstudianteResumenDto {
  id: number;
  codigoSiagie: string;
  nombres: string;
  apellidos: string;
}

/** Criterios de búsqueda y paginación para listar estudiantes. */
export interface EstudianteFiltroRequestDto {
  termino?: string;
  aulaId?: number;
  nivel?: Nivel | '';
  grado?: string;
  seccion?: string;
  anioEscolar?: number;
  activo?: boolean;
  page?: number;
  size?: number;
}
