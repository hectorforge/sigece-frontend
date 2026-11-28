import { HttpErrorResponse } from '@angular/common/http';
import { ApiError, ApiResponse } from '../models/dtos/common';

/**
 * Extrae la estructura ApiError real del Backend (error.code, error.message,
 * error.suggestion, error.details) desde una respuesta HTTP fallida.
 */
export function extraerApiError(err: unknown): ApiError | null {
  if (err instanceof HttpErrorResponse) {
    const body = err.error as Partial<ApiResponse<unknown>> | null;
    if (body && typeof body === 'object' && body.error?.message) {
      return body.error;
    }
  }
  return null;
}

/**
 * Igual que extraerApiError, pero también interpreta cuerpos recibidos como
 * Blob (descargas de reportes con responseType 'blob').
 */
export async function leerApiError(err: unknown): Promise<ApiError | null> {
  const directo = extraerApiError(err);
  if (directo) return directo;

  if (err instanceof HttpErrorResponse && err.error instanceof Blob) {
    try {
      const body = JSON.parse(await err.error.text()) as Partial<ApiResponse<unknown>>;
      return body.error?.message ? body.error : null;
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Mensaje legible de una respuesta fallida: prioriza el mensaje exacto del
 * Backend y nunca expone detalles técnicos crudos al usuario.
 */
export function mensajeDeError(err: unknown, respaldo = 'Ocurrió un error inesperado.'): string {
  const apiError = extraerApiError(err);
  if (apiError) return apiError.message;

  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'No se pudo conectar con el servidor. Verifica tu conexión.';
    const body = err.error as Partial<ApiResponse<unknown>> | null;
    return body?.message ?? respaldo;
  }
  return respaldo;
}
