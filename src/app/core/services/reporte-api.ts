/**
 * Servicio API de Reportes.
 * Contrato: pe.gob.minedu.sigece.web.contracts.IReporteContractApi (/api/v1/reportes).
 */
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/dtos/common';
import {
  FormatoReporte,
  ReporteFiltroRequestDto,
  ReporteResponseDto,
  TipoReporteResponseDto,
} from '../models/dtos/reportes';
import { DashboardFiltroRequestDto } from '../models/dtos/dashboard';

@Injectable({ providedIn: 'root' })
export class ReporteApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/reportes`;

  /** GET /api/v1/reportes/tipos - Catálogo de tipos de reporte disponibles. */
  listarTipos(): Observable<TipoReporteResponseDto[]> {
    return this.http
      .get<ApiResponse<TipoReporteResponseDto[]>>(`${this.base}/tipos`)
      .pipe(map((res) => res.data ?? []));
  }

  /** POST /api/v1/reportes/previsualizar - Vista previa tabular de un reporte. */
  previsualizar(filtro: ReporteFiltroRequestDto): Observable<ReporteResponseDto> {
    return this.http
      .post<ApiResponse<ReporteResponseDto>>(`${this.base}/previsualizar`, filtro)
      .pipe(map((res) => res.data!));
  }

  /** GET /api/v1/reportes/expedientes/{id} - Exporta el expediente individual de un caso. */
  exportarExpediente(
    incidenteId: string,
    formato: FormatoReporte = 'PDF',
    anonimizar = false,
  ): Observable<Blob> {
    const params = new HttpParams().set('formato', formato).set('anonimizar', String(anonimizar));
    return this.descargar(
      `${this.base}/expedientes/${incidenteId}`,
      params,
      `Expediente_${incidenteId}.${extension(formato)}`,
    );
  }

  /** GET /api/v1/reportes/libro-incidencias - Exporta el Libro Oficial de Incidencias. */
  exportarLibroIncidencias(formato: FormatoReporte = 'PDF', anonimizar = false): Observable<Blob> {
    const params = new HttpParams().set('formato', formato).set('anonimizar', String(anonimizar));
    return this.descargar(
      `${this.base}/libro-incidencias`,
      params,
      `Libro_Incidencias.${extension(formato)}`,
    );
  }

  /** GET /api/v1/reportes/derivaciones-siseve - Exporta el padrón de derivaciones a SíSeVe. */
  exportarDerivacionesSiseve(
    formato: FormatoReporte = 'PDF',
    filtro?: DashboardFiltroRequestDto,
  ): Observable<Blob> {
    return this.descargar(
      `${this.base}/derivaciones-siseve`,
      this.paramsConFiltros(formato, filtro),
      `Derivaciones_Siseve.${extension(formato)}`,
    );
  }

  /** GET /api/v1/reportes/dashboard-metricas - Exporta el consolidado de métricas. */
  exportarDashboardMetricas(
    formato: FormatoReporte = 'PDF',
    filtro?: DashboardFiltroRequestDto,
  ): Observable<Blob> {
    return this.descargar(
      `${this.base}/dashboard-metricas`,
      this.paramsConFiltros(formato, filtro),
      `Metricas_Convivencia.${extension(formato)}`,
    );
  }

  private paramsConFiltros(formato: FormatoReporte, filtro?: DashboardFiltroRequestDto): HttpParams {
    let params = new HttpParams().set('formato', formato);
    if (filtro?.fechaDesde) params = params.set('fechaDesde', filtro.fechaDesde);
    if (filtro?.fechaHasta) params = params.set('fechaHasta', filtro.fechaHasta);
    if (filtro?.nivel) params = params.set('nivel', filtro.nivel);
    if (filtro?.grado) params = params.set('grado', filtro.grado);
    return params;
  }

  private descargar(url: string, params: HttpParams, nombrePorDefecto: string): Observable<Blob> {
    return this.http.get(url, { params, responseType: 'blob', observe: 'response' }).pipe(
      tap((res: HttpResponse<Blob>) => {
        if (res.body) {
          this.forzarDescargaEnNavegador(res.body, this.extraerNombreArchivo(res, nombrePorDefecto));
        }
      }),
      map((res) => res.body as Blob),
    );
  }

  private extraerNombreArchivo(response: HttpResponse<Blob>, fallback: string): string {
    const header = response.headers.get('content-disposition');
    if (!header) return fallback;
    const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(header);
    return matches?.[1] ? matches[1].replace(/['"]/g, '').trim() : fallback;
  }

  private forzarDescargaEnNavegador(blob: Blob, nombreArchivo: string): void {
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = nombreArchivo;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.URL.revokeObjectURL(url);
  }
}

function extension(formato: FormatoReporte): string {
  return formato === 'PDF' ? 'pdf' : 'xlsx';
}
