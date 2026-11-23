// ============================================================================
// SIGECE - Servicio API de Apoderados
// Coincide con pe.gob.minedu.sigece.web.contracts.IApoderadoContractApi
// Base: /api/v1/apoderados
// ============================================================================

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/dtos/common';
import {
  ApoderadoFiltroRequestDto,
  ApoderadoRequestDto,
  ApoderadoResponseDto,
  AsignarApoderadoRequestDto,
  VinculoFamiliarResponseDto,
} from '../models/dtos/apoderados';

@Injectable({ providedIn: 'root' })
export class ApoderadoApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/apoderados`;

  /** POST /api/v1/apoderados - Registrar nuevo apoderado */
  registrar(dto: ApoderadoRequestDto): Observable<ApoderadoResponseDto> {
    return this.http
      .post<ApiResponse<ApoderadoResponseDto>>(this.base, dto)
      .pipe(map((r) => r.data!));
  }

  /** PATCH /api/v1/apoderados/{id}/contacto - Actualizar datos de contacto */
  actualizarContacto(id: number, dto: ApoderadoRequestDto): Observable<ApoderadoResponseDto> {
    return this.http
      .patch<ApiResponse<ApoderadoResponseDto>>(`${this.base}/${id}/contacto`, dto)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/apoderados/{id} - Obtener apoderado por ID */
  obtenerPorId(apoderadoId: number): Observable<ApoderadoResponseDto> {
    return this.http
      .get<ApiResponse<ApoderadoResponseDto>>(`${this.base}/${apoderadoId}`)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/apoderados/documento/{numeroDocumento} - Obtener por documento */
  obtenerPorNumeroDocumento(numeroDocumento: string): Observable<ApoderadoResponseDto> {
    return this.http
      .get<ApiResponse<ApoderadoResponseDto>>(`${this.base}/documento/${numeroDocumento}`)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/apoderados/estudiante/{estudianteId} - Listar apoderados por estudiante */
  listarPorEstudiante(estudianteId: number): Observable<ApoderadoResponseDto[]> {
    return this.http
      .get<ApiResponse<ApoderadoResponseDto[]>>(`${this.base}/estudiante/${estudianteId}`)
      .pipe(map((r) => r.data ?? []));
  }

  /** GET /api/v1/apoderados/{id}/vinculos - Listar vínculos por apoderado */
  listarVinculosPorApoderado(apoderadoId: number): Observable<VinculoFamiliarResponseDto[]> {
    return this.http
      .get<ApiResponse<VinculoFamiliarResponseDto[]>>(`${this.base}/${apoderadoId}/vinculos`)
      .pipe(map((r) => r.data ?? []));
  }

  /** GET /api/v1/apoderados/buscar - Búsqueda paginada y filtrada */
  buscar(f: ApoderadoFiltroRequestDto): Observable<PagedResult<ApoderadoResponseDto>> {
    let params = new HttpParams().set('page', String(f.page ?? 0)).set('size', String(f.size ?? 10));
    if (f.termino) params = params.set('termino', f.termino.trim());
    if (f.tipoDocumento) params = params.set('tipoDocumento', f.tipoDocumento);

    return this.http.get<ApiResponse<ApoderadoResponseDto[]>>(`${this.base}/buscar`, { params }).pipe(
      map((r) => ({
        content: r.data ?? [],
        totalElements: r.meta?.totalElements ?? (r.data ?? []).length,
      }))
    );
  }

  /** PATCH /api/v1/apoderados/{apoderadoId}/estudiantes/{estudianteId}/principal - Marcar contacto principal */
  marcarPrincipal(apoderadoId: number, estudianteId: number): Observable<void> {
    return this.http
      .patch<ApiResponse<void>>(
        `${this.base}/${apoderadoId}/estudiantes/${estudianteId}/principal`,
        {}
      )
      .pipe(map(() => void 0));
  }

  /** DELETE /api/v1/apoderados/{id} - Eliminar apoderado (lógico) */
  eliminar(apoderadoId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${apoderadoId}`);
  }
}
