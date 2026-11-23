import { Parentesco, TipoDocumento } from '../../enums';

/** Datos de entrada para registrar o actualizar un apoderado. */
export interface ApoderadoRequestDto {
  nombres: string;
  apellidos: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  telefono: string;
  correo: string | null;
}

/** Datos de salida con la información de un apoderado. */
export interface ApoderadoResponseDto {
  id: number;
  nombres: string;
  apellidos: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  telefono: string;
  correo: string | null;
  createdAt: string;
}

/** Criterios de búsqueda y paginación para listar apoderados. */
export interface ApoderadoFiltroRequestDto {
  termino?: string;
  tipoDocumento?: TipoDocumento | '';
  page?: number;
  size?: number;
}

/** Datos de entrada para vincular un apoderado a un estudiante. */
export interface AsignarApoderadoRequestDto {
  apoderadoId: number;
  parentesco: Parentesco;
  esContactoPrincipal: boolean;
}

/** Datos de salida con la información del vínculo entre estudiante y apoderado. */
export interface VinculoFamiliarResponseDto {
  estudianteId: number;
  apoderadoId: number;
  nombreApoderado: string;
  nombreEstudiante: string;
  numeroDocumento: string;
  parentesco: Parentesco;
  esContactoPrincipal: boolean;
  telefono: string;
  correo: string | null;
}
