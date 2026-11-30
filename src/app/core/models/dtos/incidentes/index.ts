import { EstadoIncidente, Gravedad, MedioOcurrencia, RolInvolucrado } from '../../enums';
import { AccionSeguimientoResponseDto } from '../seguimiento';
import { NotificacionResponseDto } from '../notificaciones';

/** Datos de entrada para registrar un nuevo incidente. */
export interface IncidenteRequestDto {
  tipoIncidenciaId: number;
  gravedad: Gravedad;
  descripcion: string;
  lugarOcurrencia: string;
  medioOcurrencia?: MedioOcurrencia;
  fechaOcurrencia: string;
  notificarApoderado?: boolean;
}

/** Datos de salida con la información completa de un incidente. */
export interface IncidenteResponseDto {
  id: string;
  codigoCaso: string;
  tipoIncidenciaId: number;
  tipoIncidenciaNombre: string;
  gravedad: Gravedad;
  descripcion: string;
  lugarOcurrencia: string;
  medioOcurrencia: MedioOcurrencia;
  fechaOcurrencia: string;
  fechaRegistro: string;
  estado: EstadoIncidente;
  notificarApoderado: boolean;
  reportadoPorId: number;
  reportadoPorNombre: string;
  responsableActualId: number | null;
  responsableActualNombre: string | null;
  fechaResolucion: string | null;
  resueltoPorNombre: string | null;
  actaCierre: string | null;
  conclusionesFinales: string | null;
  fechaCierre: string | null;
  cerradoPorNombre: string | null;
  reportadoSiseve: boolean;
  fechaReporteSiseve: string | null;
  codigoSiseve: string | null;
  observacionesSiseve: string | null;
  derivadoPorNombre: string | null;
  createdAt: string;
  fechaEstado: string | null;
  historialEstado?: Array<{ id: number; fechaCambio: string; estadoAnterior: string; estadoNuevo: string; usuarioCambio: number | null }> | null;
  bitacoraEstado?: Array<{ id: number; fechaInicio: string; estado: string; fechaInicioFormato: string; usuarioCambio: number | null }> | null;
}

/** Datos resumidos de un incidente para listados. */
export interface IncidenteResumenResponseDto {
  id: string;
  codigoCaso: string;
  tipoIncidenciaNombre: string;
  gravedad: Gravedad;
  lugarOcurrencia: string;
  fechaOcurrencia: string;
  estado: EstadoIncidente;
  responsableNombre: string | null;
  estudiantes: string[];
}

/** Datos de salida con el expediente completo de un incidente. */
export interface IncidenteExpedienteResponseDto {
  incidente: IncidenteResponseDto;
  involucrados: InvolucradoResponseDto[];
  seguimiento: AccionSeguimientoResponseDto[];
  evidencias: AdjuntoResponseDto[];
  notificaciones: NotificacionResponseDto[];
  bitacoraEstados?: BitacoraEstadoIncidenteResponseDto[] | null;
  historialAsignaciones?: HistorialAsignacionResponsableResponseDto[] | null;
  historialGravedades?: HistorialGravedadIncidenteResponseDto[] | null;
}

/** Entrada de la bitácora de estados del expediente. */
export interface BitacoraEstadoIncidenteResponseDto {
  id: number;
  estado: string;
  fechaInicio: string;
  fechaFin: string | null;
  usuarioCambio: number | null;
  usuarioCambioNombre: string | null;
  motivo: string | null;
  fechaInicioFormato: string | null;
}

/** Entrada del historial de responsables del expediente. */
export interface HistorialAsignacionResponsableResponseDto {
  id: number;
  responsableAnteriorId: number | null;
  responsableAnteriorNombre: string | null;
  responsableNuevoId: number;
  responsableNuevoNombre: string | null;
  usuarioCambio: number | null;
  usuarioCambioNombre: string | null;
  motivo: string | null;
  fechaCambio: string;
  fechaCambioFormato: string | null;
}

/** Entrada del historial de gravedad del expediente. */
export interface HistorialGravedadIncidenteResponseDto {
  id: number;
  gravedadAnterior: Gravedad;
  gravedadNueva: Gravedad;
  justificacion: string;
  usuarioCambio: number | null;
  usuarioCambioNombre: string | null;
  fechaCambio: string;
  fechaCambioFormato: string | null;
}

/** Criterios de búsqueda y paginación para listar incidentes. */
export interface IncidenteFiltroRequestDto {
  termino?: string;
  estado?: EstadoIncidente | '';
  gravedad?: Gravedad | '';
  tipoIncidenciaId?: number;
  fechaDesde?: string;
  fechaHasta?: string;
  reincidencia?: boolean;
  page?: number;
  size?: number;
}

/** Datos de entrada para cambiar el estado de un incidente. */
export interface CambiarEstadoRequestDto {
  nuevoEstado: EstadoIncidente;
  motivo: string;
}

/** Datos de entrada para cerrar un caso con sus conclusiones finales. */
export interface CerrarCasoRequestDto {
  conclusionesFinales: string;
}

/** Datos de entrada para resolver un incidente. */
export interface ResolverIncidenteRequestDto {
  observaciones?: string;
}

/** Datos de entrada para clasificar la gravedad de un incidente. */
export interface ClasificarGravedadRequestDto {
  gravedad: Gravedad;
  justificacion: string;
}

/** Datos de entrada para asignar un responsable a un incidente. */
export interface AsignarResponsableRequestDto {
  responsableId: number;
  motivo?: string;
}

/** Datos de entrada para registrar la derivación de un incidente a SíSeVe. */
export interface DerivacionSiseveRequestDto {
  codigoSiseve: string;
  fechaReporteSiseve: string;
  observacionesSiseve?: string;
}

/** Datos de entrada para evaluar la reincidencia de un estudiante. */
export interface ReincidenciaRequestDto {
  estudianteId: number;
  fechaReferencia?: string;
}

/** Datos de salida con el resultado de la evaluación de reincidencia. */
export interface ReincidenciaResponseDto {
  estudianteId: number;
  superaUmbral: boolean;
  totalIncidentesEnPeriodo: number;
  umbralConfigurado: number;
  periodoDiasEvaluado: number;
  incidentesIds: string[];
}

/** Datos de salida de un caso pendiente de atención. */
export interface CasoPendienteResponseDto {
  incidenteId: string;
  codigoCaso: string;
  gravedad: Gravedad;
  estado: EstadoIncidente;
  fechaRegistro: string;
  horasSinAtencion: number;
  responsableNombre: string | null;
}

/** Respuesta con la verificación de los requisitos previos al cierre. */
export interface CierreChecklistResponseDto {
  todasLasAccionesCompletadas: boolean;
  apoderadosNotificados: boolean;
  actaCierrePresente: boolean;
  cumplePlazosLegales: boolean;
  listoParaCierre: boolean;
  observacionesPendientes: string[];
}

/** Datos de entrada para registrar un involucrado en un incidente. */
export interface InvolucradoRequestDto {
  estudianteId?: number;
  usuarioId?: number;
  rolInvolucrado: RolInvolucrado;
  observaciones?: string;
}

/** Datos de salida con la información de un involucrado. */
export interface InvolucradoResponseDto {
  id: number;
  incidenteId: string;
  estudianteId: number | null;
  usuarioId: number | null;
  nombreCompleto: string;
  documentoIdentidad: string | null;
  tipoInvolucrado: string | null;
  rolInvolucrado: RolInvolucrado;
  observaciones: string | null;
  createdAt: string;
}

/** Datos de salida con los involucrados agrupados por rol. */
export interface InvolucradosAgrupadosResponseDto {
  victimas: InvolucradoResponseDto[];
  agresores: InvolucradoResponseDto[];
  testigos: InvolucradoResponseDto[];
}

/** Datos de entrada para retirar a un involucrado. */
export interface RemoverInvolucradoRequestDto {
  motivo: string;
}

/** Datos de entrada para registrar una evidencia adjunta. */
export interface AdjuntoRequestDto {
  accionId?: number;
  descripcion: string;
}

/** Datos de salida con la información de una evidencia adjunta. */
export interface AdjuntoResponseDto {
  id: number;
  incidenteId: string;
  accionId: number | null;
  subidoPorId: number;
  subidoPorNombre: string;
  nombreOriginal: string;
  descripcion: string;
  tipoMime: string;
  tamanoBytes: number;
  urlStorage: string | null;
  hashSha256: string;
  activo: boolean;
  createdAt: string;
}

/** Respuesta con la URL temporal de descarga de una evidencia. */
export interface AdjuntoUrlResponseDto {
  adjuntoId: number;
  nombreOriginal: string;
  urlDescargaTemporal: string;
  expiraEn: string;
}

/** Datos de entrada para eliminar una evidencia. */
export interface EliminarAdjuntoRequestDto {
  motivoEliminacion: string;
}

/** Respuesta con el resultado de la verificación de integridad (hash). */
export interface IntegridadResponseDto {
  adjuntoId: number;
  hashRegistrado: string;
  hashCalculado: string;
  integro: boolean;
  detalle: string;
}
