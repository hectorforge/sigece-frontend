/**
 * Interceptor central de errores HTTP.
 * Ante un 401 intenta renovar el access token una sola vez y reintentar la
 * petición; si la renovación falla, cierra la sesión. El resto de errores
 * se notifican al usuario con el mensaje del Backend (ApiResponse).
 */
import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { Auth } from '../auth/auth';
import { AlertService } from '../services/alert.service';
import { mensajeDeError } from '../utils/api-error';

const REINTENTADA = new HttpContextToken<boolean>(() => false);
const RUTAS_AUTH = ['/auth/login', '/auth/refresh', '/auth/logout'];

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const alerta = inject(AlertService);
  const auth = inject(Auth);
  const esRutaAuth = RUTAS_AUTH.some((ruta) => req.url.includes(ruta));

  return next(req).pipe(
    catchError((e: HttpErrorResponse) => {
      if (esRutaAuth) return throwError(() => e);

      if (e.status === 401 && !req.context.get(REINTENTADA) && auth.refreshTokenValue) {
        return auth.refreshCompartido().pipe(
          switchMap((sesion) =>
            next(
              req.clone({
                setHeaders: { Authorization: `Bearer ${sesion.accessToken}` },
                context: req.context.set(REINTENTADA, true),
              }),
            ),
          ),
          catchError((errorRefresh) => {
            auth.logout();
            return throwError(() => errorRefresh);
          }),
        );
      }

      if (e.status === 401) auth.logout();
      else if (e.status === 403) alerta.error('No tiene permisos para esta acción', 'Acceso denegado');
      else if (e.status === 400 || e.status === 409 || e.status === 404) alerta.error(mensajeDeError(e, 'Solicitud no válida'));
      else if (e.status >= 500 || e.status === 0) alerta.error('No se pudo conectar con el servidor', 'Error de conexión');

      return throwError(() => e);
    }),
  );
};
