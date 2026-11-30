// ============================================================================
// SIGECE - Servicio API de Incidentes
// Coincide con pe.gob.minedu.sigece.web.contracts.IIncidenteContractApi,
// IIncidenteAdjuntoContractApi e IIncidenteInvolucradoContractApi
// Base: /api/v1/incidentes
// ============================================================================

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/dtos/common';
import {
  EstadoIncidente,
  Gravedad,
} from '../models/enums';
import {
  AdjuntoResponseDto,
  AdjuntoUrlResponseDto,
  AsignarResponsableRequestDto,
  BitacoraEstadoIncidenteResponseDto,
  CambiarEstadoRequestDto,
  CasoPendienteResponseDto,
  CerrarCasoRequestDto,
  CierreChecklistResponseDto,
  ClasificarGravedadRequestDto,
  DerivacionSiseveRequestDto,
  EliminarAdjuntoRequestDto,
  IncidenteExpedienteResponseDto,
  IncidenteFiltroRequestDto,
  IncidenteRequestDto,
  IncidenteResponseDto,
  IncidenteResumenResponseDto,
  IntegridadResponseDto,
  InvolucradoRequestDto,
  InvolucradoResponseDto,
  ReincidenciaRequestDto,
  ReincidenciaResponseDto,
  ResolverIncidenteRequestDto,
} from '../models/dtos/incidentes';

@Injectable({ providedIn: 'root' })
export class IncidenteApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/incidentes`;

  /** POST /api/v1/incidentes - Registrar un nuevo incidente */
  registrar(dto: IncidenteRequestDto): Observable<IncidenteResponseDto> {
    return this.http
      .post<ApiResponse<IncidenteResponseDto>>(this.base, dto)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/incidentes/{id} - Obtener expediente completo */
  obtener(incidenteId: string): Observable<IncidenteExpedienteResponseDto> {
    return this.http
      .get<ApiResponse<IncidenteExpedienteResponseDto>>(`${this.base}/${incidenteId}`)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/incidentes/buscar - Búsqueda paginada y filtrada */
  buscar(filtro: IncidenteFiltroRequestDto): Observable<PagedResult<IncidenteResumenResponseDto>> {
    let params = new HttpParams();
    if (filtro.termino) params = params.set('termino', filtro.termino.trim());
    if (filtro.estado) params = params.set('estado', filtro.estado);
    if (filtro.gravedad) params = params.set('gravedad', filtro.gravedad);
    if (filtro.tipoIncidenciaId) params = params.set('tipoIncidenciaId', filtro.tipoIncidenciaId.toString());
    if (filtro.fechaDesde) params = params.set('fechaDesde', filtro.fechaDesde);
    if (filtro.fechaHasta) params = params.set('fechaHasta', filtro.fechaHasta);
    if (filtro.reincidencia !== undefined && filtro.reincidencia !== null) {
      params = params.set('reincidencia', String(filtro.reincidencia));
    }
    const page = filtro.page ?? 0;
    const size = filtro.size ?? 10;
    params = params.set('page', String(page)).set('size', String(size));

    return this.http.get<ApiResponse<IncidenteResumenResponseDto[]>>(`${this.base}/buscar`, { params }).pipe(
      map((r) => ({
        content: r.data ?? [],
        totalElements: r.meta?.totalElements ?? (r.data ?? []).length,
      }))
    );
  }

  /** GET /api/v1/incidentes - Listar todos (solo ADMINISTRADOR) */
  listarTodos(): Observable<IncidenteResumenResponseDto[]> {
    return this.http
      .get<ApiResponse<IncidenteResumenResponseDto[]>>(this.base)
      .pipe(map((r) => r.data ?? []));
  }

  /** PATCH /api/v1/incidentes/{id}/responsable - Asignar o reasignar responsable */
  asignarResponsable(incidenteId: string, dto: AsignarResponsableRequestDto): Observable<IncidenteResponseDto> {
    return this.http
      .patch<ApiResponse<IncidenteResponseDto>>(`${this.base}/${incidenteId}/responsable`, dto)
      .pipe(map((r) => r.data!));
  }

  /** PATCH /api/v1/incidentes/{id}/gravedad - Clasificar gravedad */
  clasificarGravedad(incidenteId: string, gravedad: Gravedad, justificacion: string): Observable<IncidenteResponseDto> {
    const dto: ClasificarGravedadRequestDto = { gravedad, justificacion };
    return this.http
      .patch<ApiResponse<IncidenteResponseDto>>(`${this.base}/${incidenteId}/gravedad`, dto)
      .pipe(map((r) => r.data!));
  }

  /** PATCH /api/v1/incidentes/{id}/estado - Cambiar estado */
  cambiarEstado(incidenteId: string, nuevoEstado: EstadoIncidente, motivo: string): Observable<IncidenteResponseDto> {
    const dto: CambiarEstadoRequestDto = { nuevoEstado, motivo };
    return this.http
      .patch<ApiResponse<IncidenteResponseDto>>(`${this.base}/${incidenteId}/estado`, dto)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/incidentes/{id}/transiciones - Transiciones de estado permitidas */
  transiciones(incidenteId: string): Observable<EstadoIncidente[]> {
    return this.http
      .get<ApiResponse<EstadoIncidente[]>>(`${this.base}/${incidenteId}/transiciones`)
      .pipe(map((r) => r.data ?? []));
  }

  /** GET /api/v1/incidentes/{id}/bitacora-estados - Bitácora de estados del expediente */
  bitacoraEstados(incidenteId: string): Observable<BitacoraEstadoIncidenteResponseDto[]> {
    return this.http
      .get<ApiResponse<BitacoraEstadoIncidenteResponseDto[]>>(`${this.base}/${incidenteId}/bitacora-estados`)
      .pipe(map((r) => r.data ?? []));
  }

  /** POST /api/v1/incidentes/{id}/resolucion - Resolver incidente */
  resolver(incidenteId: string, observaciones?: string): Observable<IncidenteResponseDto> {
    const dto: ResolverIncidenteRequestDto = { observaciones };
    return this.http
      .post<ApiResponse<IncidenteResponseDto>>(`${this.base}/${incidenteId}/resolucion`, dto)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/incidentes/{id}/cierre/checklist - Checklist previo al cierre */
  checklistCierre(incidenteId: string): Observable<CierreChecklistResponseDto> {
    return this.http
      .get<ApiResponse<CierreChecklistResponseDto>>(`${this.base}/${incidenteId}/cierre/checklist`)
      .pipe(map((r) => r.data!));
  }

  /** POST /api/v1/incidentes/{id}/cierre - Cerrar caso con documento de acta (multipart/form-data) */
  cerrar(incidenteId: string, archivo: File, conclusionesFinales: string): Observable<IncidenteResponseDto> {
    const fd = new FormData();
    const dto = { conclusionesFinales };
    fd.append('datos', new Blob([JSON.stringify(dto)], { type: 'application/json' }));
    fd.append('archivo', archivo, archivo.name);

    return this.http
      .post<ApiResponse<IncidenteResponseDto>>(`${this.base}/${incidenteId}/cierre`, fd)
      .pipe(map((r) => r.data!));
  }

  /** POST /api/v1/incidentes/{id}/derivacion-siseve - Registrar derivación a SíSeVe */
  derivarSiseve(
    incidenteId: string,
    codigoSiseve: string,
    fechaReporteSiseve: string,
    observacionesSiseve?: string
  ): Observable<IncidenteResponseDto> {
    const dto: DerivacionSiseveRequestDto = {
      codigoSiseve,
      fechaReporteSiseve,
      observacionesSiseve,
    };
    return this.http
      .post<ApiResponse<IncidenteResponseDto>>(`${this.base}/${incidenteId}/derivacion-siseve`, dto)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/incidentes/pendientes - Casos pendientes de atención */
  listarPendientes(diasUmbral = 3): Observable<CasoPendienteResponseDto[]> {
    const params = new HttpParams().set('diasUmbral', String(diasUmbral));
    return this.http
      .get<ApiResponse<CasoPendienteResponseDto[]>>(`${this.base}/pendientes`, { params })
      .pipe(map((r) => r.data ?? []));
  }

  /** GET /api/v1/incidentes/reincidencia - Evaluar reincidencia de un estudiante */
  evaluarReincidencia(dto: ReincidenciaRequestDto): Observable<ReincidenciaResponseDto> {
    let params = new HttpParams().set('estudianteId', String(dto.estudianteId));
    if (dto.fechaReferencia) {
      params = params.set('fechaReferencia', dto.fechaReferencia);
    }
    return this.http
      .get<ApiResponse<ReincidenciaResponseDto>>(`${this.base}/reincidencia`, { params })
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/incidentes/estudiante/{id}/historial - Historial de incidentes de un estudiante */
  historialPorEstudiante(estudianteId: number): Observable<IncidenteResumenResponseDto[]> {
    return this.http
      .get<ApiResponse<IncidenteResumenResponseDto[]>>(`${this.base}/estudiante/${estudianteId}/historial`)
      .pipe(map((r) => r.data ?? []));
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Involucrados (IIncidenteInvolucradoContractApi)
  // ─────────────────────────────────────────────────────────────────────────

  /** GET /api/v1/incidentes/{id}/involucrados - Listar involucrados del incidente */
  listarInvolucrados(incidenteId: string): Observable<InvolucradoResponseDto[]> {
    return this.http
      .get<ApiResponse<InvolucradoResponseDto[]>>(`${this.base}/${incidenteId}/involucrados`)
      .pipe(map((r) => r.data ?? []));
  }

  /** POST /api/v1/incidentes/{id}/involucrados - Agregar involucrado */
  agregarInvolucrado(incidenteId: string, dto: InvolucradoRequestDto): Observable<InvolucradoResponseDto> {
    return this.http
      .post<ApiResponse<InvolucradoResponseDto>>(`${this.base}/${incidenteId}/involucrados`, dto)
      .pipe(map((r) => r.data!));
  }

  /** DELETE /api/v1/incidentes/{id}/involucrados/{involucradoId} - Remover involucrado */
  retirarInvolucrado(incidenteId: string, involucradoId: number, motivo: string): Observable<void> {
    const dto: { motivo: string } = { motivo };
    return this.http
      .delete<ApiResponse<void>>(`${this.base}/${incidenteId}/involucrados/${involucradoId}`, { body: dto })
      .pipe(map(() => void 0));
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Adjuntos / Evidencias (IIncidenteAdjuntoContractApi)
  // ─────────────────────────────────────────────────────────────────────────

  /** POST /api/v1/incidentes/{id}/adjuntos - Suber evidencia (multipart/form-data) */
  subirEvidencia(incidenteId: string, archivo: File, descripcion: string): Observable<AdjuntoResponseDto> {
    const fd = new FormData();
    fd.append('datos', new Blob([JSON.stringify({ descripcion })], { type: 'application/json' }));
    fd.append('archivo', archivo);

    return this.http
      .post<ApiResponse<AdjuntoResponseDto>>(`${this.base}/${incidenteId}/adjuntos`, fd)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/adjuntos/{id}/descarga - URL temporal de descarga */
  urlDescarga(adjuntoId: number, minutos = 15): Observable<string> {
    const params = new HttpParams().set('minutos', String(minutos));
    return this.http
      .get<ApiResponse<AdjuntoUrlResponseDto>>(`${environment.apiUrl}/adjuntos/${adjuntoId}/descarga`, { params })
      .pipe(map((r) => r.data!.urlDescargaTemporal));
  }

  /** GET /api/v1/incidentes/{id}/acta-cierre/descarga - URL temporal del acta de cierre */
  urlActaCierre(incidenteId: string, minutos = 15): Observable<string> {
    const params = new HttpParams().set('minutos', String(minutos));
    return this.http
      .get<ApiResponse<{ urlDescargaTemporal: string }>>(`${this.base}/${incidenteId}/acta-cierre/descarga`, { params })
      .pipe(map((r) => r.data!.urlDescargaTemporal));
  }

  /** GET /api/v1/adjuntos/{id}/integridad - Verificar integridad SHA-256 */
  verificarIntegridad(adjuntoId: number): Observable<IntegridadResponseDto> {
    return this.http
      .get<ApiResponse<IntegridadResponseDto>>(`${environment.apiUrl}/adjuntos/${adjuntoId}/integridad`)
      .pipe(map((r) => r.data!));
  }

  /** DELETE /api/v1/adjuntos/{id} - Eliminar evidencia (lógica) */
  eliminarEvidencia(adjuntoId: number, motivoEliminacion: string): Observable<void> {
    const dto: EliminarAdjuntoRequestDto = { motivoEliminacion };
    return this.http
      .delete<ApiResponse<void>>(`${environment.apiUrl}/adjuntos/${adjuntoId}`, { body: dto })
      .pipe(map(() => void 0));
  }
}
