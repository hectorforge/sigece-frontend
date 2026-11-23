import { EstadoAccion, TipoAccion } from '../../enums';

/** Datos de entrada para registrar una acción de seguimiento. */
export interface AccionSeguimientoRequestDto {
  tipoAccion: TipoAccion;
  descripcion: string;
  fechaAccion?: string | null;
  fechaProgramada?: string | null;
  fechaProximaRevision?: string | null;
}

/** Datos de salida con la información de una acción de seguimiento. */
export interface AccionSeguimientoResponseDto {
  id: number;
  incidenteId: string;
  usuarioId: number;
  usuarioNombre: string;
  tipoAccion: TipoAccion;
  descripcion: string;
  fechaAccion: string;
  fechaProximaRevision: string | null;
  estadoAccion: EstadoAccion;
  fechaCompletada: string | null;
  createdAt: string;
}

/** Criterios de filtrado para listar acciones de seguimiento. */
export interface AccionFiltroRequestDto {
  tipoAccion?: TipoAccion;
  estadoAccion?: EstadoAccion;
  fechaDesde?: string;
  fechaHasta?: string;
}

/** Datos de entrada para cambiar el estado de una acción. */
export interface AccionEstadoRequestDto {
  nuevoEstado: EstadoAccion;
  comentarioEjecucion?: string;
}

/** Datos de entrada para reprogramar la fecha de revisión. */
export interface AccionRevisionRequestDto {
  nuevaFechaRevision: string;
  justificacion: string;
}
