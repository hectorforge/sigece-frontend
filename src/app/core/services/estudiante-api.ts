// ============================================================================
// SIGECE - Servicio API de Estudiantes
// Coincide con pe.gob.minedu.sigece.web.contracts.IEstudianteContractApi
// Base: /api/v1/estudiantes
// ============================================================================

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/dtos/common';
import { AsignarApoderadoRequestDto, VinculoFamiliarResponseDto } from '../models/dtos/apoderados';
import {
  EstudianteFiltroRequestDto,
  EstudiantePerfilResponseDto,
  EstudianteRequestDto,
  EstudianteResponseDto,
  EstudianteResumenDto,
} from '../models/dtos/estudiantes';

@Injectable({ providedIn: 'root' })
export class EstudianteApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/estudiantes`;

  /** POST /api/v1/estudiantes - Registrar nuevo estudiante */
  registrar(dto: EstudianteRequestDto): Observable<EstudianteResponseDto> {
    return this.http
      .post<ApiResponse<EstudianteResponseDto>>(this.base, dto)
      .pipe(map((r) => r.data!));
  }

  /** PUT /api/v1/estudiantes/{id} - Actualizar datos del estudiante */
  actualizar(id: number, dto: EstudianteRequestDto): Observable<EstudianteResponseDto> {
    return this.http
      .put<ApiResponse<EstudianteResponseDto>>(`${this.base}/${id}`, dto)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/estudiantes/{id} - Obtener estudiante por ID */
  obtenerPorId(id: number): Observable<EstudianteResponseDto> {
    return this.http
      .get<ApiResponse<EstudianteResponseDto>>(`${this.base}/${id}`)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/estudiantes/siagie/{codigo} - Obtener estudiante por código SIAGIE */
  obtenerPorCodigoSiagie(codigoSiagie: string): Observable<EstudianteResponseDto> {
    return this.http
      .get<ApiResponse<EstudianteResponseDto>>(`${this.base}/siagie/${codigoSiagie.trim()}`)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/estudiantes/{id}/perfil - Obtener perfil integral del estudiante */
  obtenerPerfil(id: number): Observable<EstudiantePerfilResponseDto> {
    return this.http
      .get<ApiResponse<EstudiantePerfilResponseDto>>(`${this.base}/${id}/perfil`)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/estudiantes/buscar - Búsqueda paginada y filtrada */
  buscar(f: Partial<EstudianteFiltroRequestDto> = {}): Observable<PagedResult<EstudianteResponseDto>> {
    let params = new HttpParams()
      .set('page', String(f.page ?? 0))
      .set('size', String(f.size ?? 10));

    if (f.termino?.trim()) params = params.set('termino', f.termino.trim());
    if (f.aulaId !== undefined && f.aulaId !== null) params = params.set('aulaId', String(f.aulaId));
    if (f.nivel) params = params.set('nivel', f.nivel);
    if (f.grado?.trim()) params = params.set('grado', f.grado.trim());
    if (f.seccion?.trim()) params = params.set('seccion', f.seccion.trim().toUpperCase());
    if (f.anioEscolar !== undefined && f.anioEscolar !== null) {
      params = params.set('anioEscolar', String(f.anioEscolar));
    }
    if (f.activo !== undefined && f.activo !== null) {
      params = params.set('activo', String(f.activo));
    }

    return this.http
      .get<ApiResponse<EstudianteResponseDto[]>>(`${this.base}/buscar`, { params })
      .pipe(
        map((r) => {
          const lista = r.data ?? [];
          return {
            content: lista,
            totalElements: r.meta?.totalElements ?? lista.length,
          };
        })
      );
  }

  /** PATCH /api/v1/estudiantes/{id}/desactivar */
  desactivar(id: number): Observable<void> {
    return this.http
      .patch<ApiResponse<void>>(`${this.base}/${id}/desactivar`, {})
      .pipe(map(() => void 0));
  }

  /** PATCH /api/v1/estudiantes/{id}/reactivar */
  reactivar(id: number): Observable<void> {
    return this.http
      .patch<ApiResponse<void>>(`${this.base}/${id}/reactivar`, {})
      .pipe(map(() => void 0));
  }

  /** DELETE /api/v1/estudiantes/{id} - Eliminar estudiante (lógico) */
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  /** POST /api/v1/estudiantes/{id}/apoderados - Asignar apoderado */
  asignarApoderado(id: number, dto: AsignarApoderadoRequestDto): Observable<VinculoFamiliarResponseDto> {
    return this.http
      .post<ApiResponse<VinculoFamiliarResponseDto>>(`${this.base}/${id}/apoderados`, dto)
      .pipe(map((r) => r.data!));
  }

  /** DELETE /api/v1/estudiantes/{id}/apoderados/{apoderadoId} - Desasignar apoderado */
  desasignarApoderado(id: number, apoderadoId: number): Observable<void> {
    return this.http
      .delete<ApiResponse<void>>(`${this.base}/${id}/apoderados/${apoderadoId}`)
      .pipe(map(() => void 0));
  }

  /** GET /api/v1/estudiantes/{id}/incidentes/conteo - Contar incidentes asociados */
  contarIncidentesAsociados(id: number): Observable<number> {
    return this.http
      .get<ApiResponse<number>>(`${this.base}/${id}/incidentes/conteo`)
      .pipe(map((r) => r.data ?? 0));
  }

  /** GET /api/v1/estudiantes/autocompletar - Autocompletar estudiantes */
  autocompletar(termino: string): Observable<EstudianteResumenDto[]> {
    const params = new HttpParams().set('termino', termino.trim());
    return this.http
      .get<ApiResponse<EstudianteResumenDto[]>>(`${this.base}/autocompletar`, { params })
      .pipe(map((r) => r.data ?? []));
  }
}
