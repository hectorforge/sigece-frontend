/**
 * Envoltorio genérico de las respuestas de la API.
 * Coincide con pe.gob.minedu.sigece.dtos.common.ApiResponse.
 */
export interface ApiResponse<T> {
  success: boolean;
  status: number;
  message: string;
  data: T | null;
  error?: ApiError;
  path?: string;
  traceId?: string;
  meta?: PaginationMeta;
  timestamp?: string;
}

/** Estructura de error de la API (pe.gob.minedu.sigece.dtos.common.ApiError). */
export interface ApiError {
  code: string;
  message: string;
  suggestion?: string;
  details?: Record<string, string>;
}

/** Metadatos de paginación (pe.gob.minedu.sigece.dtos.common.PaginationMeta). */
export interface PaginationMeta {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/** Resultado paginado que devuelven los servicios de búsqueda. */
export interface PagedResult<T> {
  content: T[];
  totalElements: number;
  meta?: PaginationMeta;
}
