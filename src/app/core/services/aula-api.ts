// ============================================================================
// SIGECE - Servicio API de Aulas
// Coincide con pe.gob.minedu.sigece.web.contracts.IAulaContractApi
// Base: /api/v1/aulas
// ============================================================================

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/dtos/common';
import {
  AulaFiltroRequestDto,
  AulaRequestDto,
  AulaResponseDto,
  AsignarTutorRequestDto,
} from '../models/dtos/aulas';

@Injectable({ providedIn: 'root' })
export class AulaApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/aulas`;

  /** POST /api/v1/aulas - Registrar nueva aula */
  registrarAula(dto: AulaRequestDto): Observable<AulaResponseDto> {
    return this.http
      .post<ApiResponse<AulaResponseDto>>(this.base, dto)
      .pipe(map((r) => r.data!));
  }

  /** PUT /api/v1/aulas/{id}/tutor - Asignar o cambiar tutor */
  asignarTutor(aulaId: number, dto: AsignarTutorRequestDto): Observable<AulaResponseDto> {
    return this.http
      .put<ApiResponse<AulaResponseDto>>(`${this.base}/${aulaId}/tutor`, dto)
      .pipe(map((r) => r.data!));
  }

  /** DELETE /api/v1/aulas/{id}/tutor - Desasignar tutor */
  desasignarTutor(aulaId: number): Observable<AulaResponseDto> {
    return this.http
      .delete<ApiResponse<AulaResponseDto>>(`${this.base}/${aulaId}/tutor`)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/aulas/{id} - Obtener aula por ID */
  obtenerPorId(aulaId: number): Observable<AulaResponseDto> {
    return this.http
      .get<ApiResponse<AulaResponseDto>>(`${this.base}/${aulaId}`)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/aulas - Buscar aulas con filtros y paginación */
  buscarAulas(filtro?: Partial<AulaFiltroRequestDto>): Observable<PagedResult<AulaResponseDto>> {
    let params = new HttpParams();
    if (filtro) {
      if (filtro.termino?.trim()) params = params.set('termino', filtro.termino.trim());
      if (filtro.nivel) params = params.set('nivel', filtro.nivel);
      if (filtro.grado?.trim()) params = params.set('grado', filtro.grado.trim());
      if (filtro.seccion?.trim()) params = params.set('seccion', filtro.seccion.trim().toUpperCase());
      if (filtro.anioEscolar !== undefined && filtro.anioEscolar !== null) {
        params = params.set('anioEscolar', String(filtro.anioEscolar));
      }
      if (filtro.tutorId !== undefined && filtro.tutorId !== null) {
        params = params.set('tutorId', String(filtro.tutorId));
      }
      if (filtro.soloSinTutor !== undefined && filtro.soloSinTutor !== null) {
        params = params.set('soloSinTutor', String(filtro.soloSinTutor));
      }
      if (filtro.activo !== undefined && filtro.activo !== null) {
        params = params.set('activo', String(filtro.activo));
      }
      if (filtro.page !== undefined && filtro.page !== null) {
        params = params.set('page', String(filtro.page));
      }
      if (filtro.size !== undefined && filtro.size !== null) {
        params = params.set('size', String(filtro.size));
      }
    }

    return this.http
      .get<ApiResponse<AulaResponseDto[]>>(this.base, { params })
      .pipe(
        map((r) => ({
          content: r.data ?? [],
          meta: r.meta,
          totalElements: r.meta?.totalElements ?? (r.data ?? []).length,
        }))
      );
  }

  /** GET /api/v1/aulas/tutor/{tutorId} - Aulas a cargo de un tutor */
  listarPorTutor(
    tutorId: number,
    anioEscolar?: number,
    page: number = 0,
    size: number = 10
  ): Observable<PagedResult<AulaResponseDto>> {
    let params = new HttpParams()
      .set('page', String(page))
      .set('size', String(size));

    if (anioEscolar !== undefined && anioEscolar !== null) {
      params = params.set('anioEscolar', String(anioEscolar));
    }

    return this.http
      .get<ApiResponse<AulaResponseDto[]>>(`${this.base}/tutor/${tutorId}`, { params })
      .pipe(
        map((r) => ({
          content: r.data ?? [],
          meta: r.meta,
          totalElements: r.meta?.totalElements ?? (r.data ?? []).length,
        }))
      );
  }

  /** GET /api/v1/aulas/opciones - Listar aulas activas para selectores */
  listarOpcionesActivas(anioEscolar?: number): Observable<AulaResponseDto[]> {
    let params = new HttpParams();
    if (anioEscolar !== undefined && anioEscolar !== null) {
      params = params.set('anioEscolar', String(anioEscolar));
    }

    return this.http
      .get<ApiResponse<AulaResponseDto[]>>(`${this.base}/opciones`, { params })
      .pipe(map((r) => r.data ?? []));
  }

  /** PATCH /api/v1/aulas/{id}/desactivar - Desactivar aula */
  desactivar(aulaId: number): Observable<void> {
    return this.http
      .patch<ApiResponse<void>>(`${this.base}/${aulaId}/desactivar`, {})
      .pipe(map(() => void 0));
  }

  /** PATCH /api/v1/aulas/{id}/reactivar - Reactivar aula */
  reactivar(aulaId: number): Observable<void> {
    return this.http
      .patch<ApiResponse<void>>(`${this.base}/${aulaId}/reactivar`, {})
      .pipe(map(() => void 0));
  }
}
