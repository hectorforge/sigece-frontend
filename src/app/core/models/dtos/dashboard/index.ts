import { Nivel } from '../../enums';

/** Datos de salida con los indicadores y agrupaciones del dashboard. */
export interface DashboardResponseDto {
  totalIncidentes: number;
  totalDerivadosSiseve: number;
  totalCerrados: number;
  porcentajeResolucion: number;
  incidentesPorGravedad: Record<string, number>;
  incidentesPorEstado: Record<string, number>;
  incidentesPorTipo: Record<string, number>;
  incidentesPorMes: Record<string, number>;
}

/** Criterios de filtrado por fechas, nivel y grado para el dashboard. */
export interface DashboardFiltroRequestDto {
  fechaDesde?: string;
  fechaHasta?: string;
  nivel?: Nivel | '';
  grado?: string;
}
