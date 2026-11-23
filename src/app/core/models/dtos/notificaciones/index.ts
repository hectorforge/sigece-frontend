import {
  CanalNotificacion,
  EstadoEnvio,
  OrigenNotificacion,
  TipoNotificacion,
} from '../../enums';

/** Representación de una notificación registrada en el expediente. */
export interface NotificacionResponseDto {
  id: number;
  incidenteId: string;
  estudianteId: number | null;
  apoderadoId: number | null;
  apoderadoNombre: string | null;
  accionId: number | null;
  plantillaId: number | null;
  enviadoPorNombre: string | null;
  tipoNotificacion: TipoNotificacion;
  origen: OrigenNotificacion;
  canal: CanalNotificacion;
  destino: string;
  asunto: string | null;
  mensaje: string | null;
  fechaEnvio: string | null;
  fechaEntrega: string | null;
  estadoEnvio: EstadoEnvio;
  intentosEnvio: number;
  detalleResultado: string | null;
  idTransaccionExterno: string | null;
  createdAt: string;
}

/** Datos para enviar una notificación manual a un apoderado. */
export interface NotificacionIncidenteRequestDto {
  estudianteId: number;
  apoderadoId?: number;
  accionId?: number;
  plantillaId?: number;
  codigoPlantilla?: string;
  variables?: Record<string, string>;
  tipoNotificacion: TipoNotificacion;
  canal?: CanalNotificacion;
  destino?: string;
  asunto?: string;
  mensaje?: string;
}

/** Parámetros de un evento de notificación automática. */
export interface NotificacionAutomaticaRequestDto {
  incidenteId: string;
  estudianteId?: number;
  accionId?: number;
  tipoNotificacion: TipoNotificacion;
  origen: OrigenNotificacion;
  codigoPlantilla: string;
  variables?: Record<string, string>;
  asunto?: string;
}

/** Resultado del envío de una notificación. */
export interface NotificacionEnvioResponseDto {
  notificacionId: number;
  estadoEnvio: EstadoEnvio;
  entregadoExitosamente: boolean;
  detalleProveedor: string | null;
  idTransaccionExterno: string | null;
  fechaEnvio: string;
}

/** Resumen del procesamiento por lotes de notificaciones automáticas. */
export interface NotificacionLoteResponseDto {
  incidenteId: string;
  totalDestinatarios: number;
  exitosos: number;
  fallidos: number;
  resultados: NotificacionEnvioResponseDto[];
}

/** Datos para actualizar el estado de entrega de una notificación. */
export interface EstadoEnvioRequestDto {
  estadoEnvio: EstadoEnvio;
  detalleResultado?: string;
  idTransaccionExterno?: string;
}

/** Datos para enviar un mensaje de prueba por WhatsApp. */
export interface NotificacionPruebaRequestDto {
  telefonoDestino: string;
  asunto: string;
  mensaje: string;
}

/** Resultado estandarizado de un envío realizado por un proveedor. */
export interface ResultadoEnvioDto {
  exitoso: boolean;
  transaccionId: string;
  detalleRespuesta: string;
}
