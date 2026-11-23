import { HttpErrorResponse } from '@angular/common/http';
import { ApiResponse } from '../models/dtos/common';

/**
 * Extrae el mensaje de error legible desde una respuesta fallida del Backend,
 * respetando la estructura ApiResponse (error.message o message raíz).
 */
export function mensajeDeError(err: unknown, respaldo = 'Ocurrió un error inesperado.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'No se pudo conectar con el servidor. Verifica tu conexión.';
    const body = err.error as Partial<ApiResponse<unknown>> | null;
    return body?.error?.message ?? body?.message ?? err.message ?? respaldo;
  }
  if (err instanceof Error) return err.message || respaldo;
  return respaldo;
}
