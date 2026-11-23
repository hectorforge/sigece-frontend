/**
 * Servicio API de Tipos de Incidencia.
 * Contrato: pe.gob.minedu.sigece.web.contracts.ITipoIncidenciaContractApi (/api/v1/tipos-incidencia).
 */
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/dtos/common';
import { CategoriaSiseve } from '../models/enums';
import {
  TipoIncidenciaFiltroRequestDto,
  TipoIncidenciaRequestDto,
  TipoIncidenciaResponseDto,
} from '../models/dtos/tipos-incidencia';

@Injectable({ providedIn: 'root' })
export class TipoIncidenciaApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/tipos-incidencia`;

  /** GET /api/v1/tipos-incidencia/buscar - Búsqueda paginada con filtros. */
  buscar(filtro?: TipoIncidenciaFiltroRequestDto): Observable<PagedResult<TipoIncidenciaResponseDto>> {
    let params = new HttpParams();
    if (filtro?.termino?.trim()) params = params.set('termino', filtro.termino.trim());
    if (filtro?.categoriaSiseve) params = params.set('categoriaSiseve', filtro.categoriaSiseve);
    if (filtro?.gravedadBase) params = params.set('gravedadBase', filtro.gravedadBase);
    if (filtro?.page !== undefined && filtro?.page !== null) params = params.set('page', String(filtro.page));
    if (filtro?.size !== undefined && filtro?.size !== null) params = params.set('size', String(filtro.size));

    return this.http
      .get<ApiResponse<TipoIncidenciaResponseDto[]>>(`${this.base}/buscar`, { params })
      .pipe(
        map((r) => ({
          content: r.data ?? [],
          totalElements: r.meta?.totalElements ?? (r.data ?? []).length,
          meta: r.meta,
        })),
      );
  }

  /** GET /api/v1/tipos-incidencia/{id} - Obtener por ID. */
  obtenerPorId(id: number): Observable<TipoIncidenciaResponseDto> {
    return this.http
      .get<ApiResponse<TipoIncidenciaResponseDto>>(`${this.base}/${id}`)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/tipos-incidencia - Listar todos (Admin). */
  listarTodos(): Observable<TipoIncidenciaResponseDto[]> {
    return this.http
      .get<ApiResponse<TipoIncidenciaResponseDto[]>>(this.base)
      .pipe(map((r) => r.data ?? []));
  }

  /** GET /api/v1/tipos-incidencia/activos - Listar tipos activos. */
  listarActivos(): Observable<TipoIncidenciaResponseDto[]> {
    return this.http
      .get<ApiResponse<TipoIncidenciaResponseDto[]>>(`${this.base}/activos`)
      .pipe(map((r) => r.data ?? []));
  }

  /** GET /api/v1/tipos-incidencia/categoria/{categoria} - Listar por categoría SíSeVe. */
  listarPorCategoriaSiseve(categoria: CategoriaSiseve): Observable<TipoIncidenciaResponseDto[]> {
    return this.http
      .get<ApiResponse<TipoIncidenciaResponseDto[]>>(`${this.base}/categoria/${categoria}`)
      .pipe(map((r) => r.data ?? []));
  }

  /** POST /api/v1/tipos-incidencia - Crear tipo de incidencia. */
  crear(dto: TipoIncidenciaRequestDto): Observable<TipoIncidenciaResponseDto> {
    return this.http
      .post<ApiResponse<TipoIncidenciaResponseDto>>(this.base, dto)
      .pipe(map((r) => r.data!));
  }

  /** PUT /api/v1/tipos-incidencia/{id} - Actualizar tipo de incidencia. */
  actualizar(id: number, dto: TipoIncidenciaRequestDto): Observable<TipoIncidenciaResponseDto> {
    return this.http
      .put<ApiResponse<TipoIncidenciaResponseDto>>(`${this.base}/${id}`, dto)
      .pipe(map((r) => r.data!));
  }

  /** PATCH /api/v1/tipos-incidencia/{id}/desactivar - Desactivar tipo. */
  desactivar(id: number): Observable<void> {
    return this.http
      .patch<ApiResponse<void>>(`${this.base}/${id}/desactivar`, {})
      .pipe(map(() => void 0));
  }

  /** PATCH /api/v1/tipos-incidencia/{id}/reactivar - Reactivar tipo. */
  reactivar(id: number): Observable<void> {
    return this.http
      .patch<ApiResponse<void>>(`${this.base}/${id}/reactivar`, {})
      .pipe(map(() => void 0));
  }
}
