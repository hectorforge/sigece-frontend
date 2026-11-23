// ============================================================================
// SIGECE - Servicio API de SíSeVe
// Coincide con pe.gob.minedu.sigece.web.contracts.ISiseveDerivacionContractApi
// Base: /api/v1/derivaciones-siseve
// ============================================================================

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/dtos/common';
import {
  SiseveDerivacionRequestDto,
  SiseveDerivacionResponseDto,
  SiseveEvaluacionResponseDto,
  SisevePendienteResponseDto,
} from '../models/dtos/siseve';

@Injectable({ providedIn: 'root' })
export class SiseveApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/derivaciones-siseve`;

  /** GET /api/v1/derivaciones-siseve/pendientes - Listar casos pendientes de derivación */
  listarPendientes(): Observable<SisevePendienteResponseDto[]> {
    return this.http
      .get<ApiResponse<SisevePendienteResponseDto[]>>(`${this.baseUrl}/pendientes`)
      .pipe(map((res) => res.data ?? []));
  }

  /** GET /api/v1/derivaciones-siseve/{id}/evaluacion - Evaluar obligación de derivación */
  evaluarCaso(incidenteId: string): Observable<SiseveEvaluacionResponseDto> {
    return this.http
      .get<ApiResponse<SiseveEvaluacionResponseDto>>(`${this.baseUrl}/${incidenteId}/evaluacion`)
      .pipe(map((res) => res.data!));
  }

  /** GET /api/v1/derivaciones-siseve/{id}/estado - Consultar estado de derivación */
  consultarEstado(incidenteId: string): Observable<SiseveDerivacionResponseDto> {
    return this.http
      .get<ApiResponse<SiseveDerivacionResponseDto>>(`${this.baseUrl}/${incidenteId}/estado`)
      .pipe(map((res) => res.data!));
  }

  /** POST /api/v1/derivaciones-siseve/{id} - Registrar derivación */
  derivarCaso(incidenteId: string, payload: SiseveDerivacionRequestDto): Observable<SiseveDerivacionResponseDto> {
    return this.http
      .post<ApiResponse<SiseveDerivacionResponseDto>>(`${this.baseUrl}/${incidenteId}`, payload)
      .pipe(map((res) => res.data!));
  }

  /** GET /api/v1/derivaciones-siseve/derivados - Listar casos ya derivados */
  listarDerivados(): Observable<SiseveDerivacionResponseDto[]> {
    return this.http
      .get<ApiResponse<SiseveDerivacionResponseDto[]>>(`${this.baseUrl}/derivados`)
      .pipe(map((res) => res.data ?? []));
  }
}
