/**
 * Servicio API de Notificaciones a apoderados.
 * Contrato: pe.gob.minedu.sigece.web.contracts.INotificacionContractApi (/api/v1/notificaciones).
 */
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/dtos/common';
import {
  EstadoEnvioRequestDto,
  NotificacionAutomaticaRequestDto,
  NotificacionEnvioResponseDto,
  NotificacionIncidenteRequestDto,
  NotificacionLoteResponseDto,
  NotificacionPruebaRequestDto,
  NotificacionResponseDto,
  ResultadoEnvioDto,
} from '../models/dtos/notificaciones';

@Injectable({ providedIn: 'root' })
export class NotificacionApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/notificaciones`;

  /** POST /api/v1/notificaciones/incidentes/{id} - Notificar a los apoderados de un incidente. */
  notificarApoderados(
    incidenteId: string,
    dto: NotificacionIncidenteRequestDto,
  ): Observable<NotificacionEnvioResponseDto> {
    return this.http
      .post<ApiResponse<NotificacionEnvioResponseDto>>(`${this.base}/incidentes/${incidenteId}`, dto)
      .pipe(map((r) => r.data!));
  }

  /** POST /api/v1/notificaciones/automaticas - Procesar notificaciones automáticas (Admin). */
  notificarAutomaticas(dto: NotificacionAutomaticaRequestDto): Observable<NotificacionLoteResponseDto> {
    return this.http
      .post<ApiResponse<NotificacionLoteResponseDto>>(`${this.base}/automaticas`, dto)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/notificaciones/incidente/{id} - Historial de notificaciones de un incidente. */
  listarPorIncidente(incidenteId: string): Observable<NotificacionResponseDto[]> {
    return this.http
      .get<ApiResponse<NotificacionResponseDto[]>>(`${this.base}/incidente/${incidenteId}`)
      .pipe(map((r) => r.data ?? []));
  }

  /** GET /api/v1/notificaciones/apoderado/{id} - Historial de notificaciones de un apoderado. */
  listarPorApoderado(apoderadoId: number): Observable<NotificacionResponseDto[]> {
    return this.http
      .get<ApiResponse<NotificacionResponseDto[]>>(`${this.base}/apoderado/${apoderadoId}`)
      .pipe(map((r) => r.data ?? []));
  }

  /** PATCH /api/v1/notificaciones/{id}/estado - Actualizar estado de envío. */
  actualizarEstadoEnvio(notificacionId: number, dto: EstadoEnvioRequestDto): Observable<NotificacionResponseDto> {
    return this.http
      .patch<ApiResponse<NotificacionResponseDto>>(`${this.base}/${notificacionId}/estado`, dto)
      .pipe(map((r) => r.data!));
  }

  /** POST /api/v1/notificaciones/{id}/reintentar - Reintentar el envío de una notificación. */
  reintentarEnvio(notificacionId: number): Observable<NotificacionEnvioResponseDto> {
    return this.http
      .post<ApiResponse<NotificacionEnvioResponseDto>>(`${this.base}/${notificacionId}/reintentar`, {})
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/notificaciones/incidente/{id}/apoderados-notificados - Verificar notificación efectiva. */
  apoderadosPrincipalesNotificados(incidenteId: string): Observable<boolean> {
    return this.http
      .get<ApiResponse<boolean>>(`${this.base}/incidente/${incidenteId}/apoderados-notificados`)
      .pipe(map((r) => r.data ?? false));
  }

  /** POST /api/v1/notificaciones/prueba - Enviar mensaje de prueba por WhatsApp (Admin). */
  enviarMensajePrueba(dto: NotificacionPruebaRequestDto): Observable<ResultadoEnvioDto> {
    return this.http
      .post<ApiResponse<ResultadoEnvioDto>>(`${this.base}/prueba`, dto)
      .pipe(map((r) => r.data!));
  }
}
