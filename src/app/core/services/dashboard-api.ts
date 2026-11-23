// ============================================================================
// SIGECE - Servicio API de Dashboard
// Coincide con pe.gob.minedu.sigece.web.contracts.IDashboardContractApi
// Base: /api/v1/dashboard
// ============================================================================

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/dtos/common';
import { DashboardFiltroRequestDto, DashboardResponseDto } from '../models/dtos/dashboard';

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  private readonly http = inject(HttpClient);

  /** GET /api/v1/dashboard/indicadores - Obtener indicadores analíticos */
  obtener(f: DashboardFiltroRequestDto) {
    let params = new HttpParams();
    if (f.fechaDesde) params = params.set('fechaDesde', f.fechaDesde);
    if (f.fechaHasta) params = params.set('fechaHasta', f.fechaHasta);
    if (f.nivel) params = params.set('nivel', f.nivel);
    if (f.grado) params = params.set('grado', f.grado);
    return this.http
      .get<ApiResponse<DashboardResponseDto>>(`${environment.apiUrl}/dashboard/indicadores`, { params })
      .pipe(map((r) => r.data));
  }
}
