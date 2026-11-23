// ============================================================================
// SIGECE - DTOs de Reportes
// Coincide con pe.gob.minedu.sigece.dtos.reportes.*
// ============================================================================

/** Datos de salida con el contenido de un reporte generado. */
export interface ReporteResponseDto {
  titulo: string;
  institucion: string;
  fechaGeneracion: string;
  generadoPor: string;
  totalRegistros: number;
  filas: Record<string, unknown>[];
}

/** Criterios de filtrado para la generación de reportes. */
export interface ReporteFiltroRequestDto {
  incidenteId?: string;
  tipoReporte?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  nivel?: string;
  grado?: string;
  estado?: string;
}

/** Información de un archivo generado por un reporte. */
export interface ArchivoResponseDto {
  nombreArchivo: string;
  tipoMime: string;
  contenido: number[];
  tamanoBytes: number;
}

/** Información de un tipo de reporte disponible. */
export interface TipoReporteResponseDto {
  codigo: string;
  nombre: string;
  descripcion: string;
  formatosSoportados: string[];
}

/** Datos de entrada para exportar un reporte. */
export interface ExportarReporteRequestDto {
  tipoReporte: string;
  formato: string;
  filtro: ReporteFiltroRequestDto;
  anonimizarDatosMenores: boolean;
}

/** Formato de reporte soportado. */
export type FormatoReporte = 'PDF' | 'EXCEL';
