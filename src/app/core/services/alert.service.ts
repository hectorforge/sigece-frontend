import { Injectable } from '@angular/core';
import Swal, { SweetAlertOptions, SweetAlertResult } from 'sweetalert2';
import { ApiError } from '../models/dtos/common';
import { leerApiError } from '../utils/api-error';

/**
 * Servicio central de alertas y confirmaciones.
 * Todas las alertas se muestran por encima de los modales de Angular Material
 * (top-layer) y los errores de la API se presentan con el mensaje, código y
 * sugerencia exactos que envía el Backend.
 */
@Injectable({ providedIn: 'root' })
export class AlertService {
  /** Pregunta de confirmación. Devuelve true si el usuario acepta. */
  async confirmar(titulo: string, texto = '', confirmarTxt = 'Sí, continuar'): Promise<boolean> {
    const r = await this.mostrar({
      title: titulo,
      text: texto,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: confirmarTxt,
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      focusCancel: true,
    });
    return r.isConfirmed;
  }

  /** Confirmación para acciones destructivas o de cambio de estado. */
  async confirmarPeligro(titulo: string, texto = '', confirmarTxt = 'Sí, continuar'): Promise<boolean> {
    const r = await this.mostrar({
      title: titulo,
      text: texto,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: confirmarTxt,
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#d33',
      reverseButtons: true,
      focusCancel: true,
    });
    return r.isConfirmed;
  }

  /** Éxito temporal automático (se cierra solo). */
  exito(mensaje: string, detalle = ''): void {
    void this.mostrar({
      icon: 'success',
      title: mensaje,
      text: detalle,
      timer: 1800,
      timerProgressBar: true,
      showConfirmButton: false,
    });
  }

  /** Éxito con botón de confirmación que espera la interacción del usuario. */
  async exitoConConfirmacion(titulo: string, texto = '', confirmarTxt = 'Aceptar'): Promise<boolean> {
    const r = await this.mostrar({
      icon: 'success',
      title: titulo,
      text: texto,
      confirmButtonText: confirmarTxt,
      confirmButtonColor: '#2563eb',
      allowOutsideClick: false,
      allowEscapeKey: false,
    });
    return r.isConfirmed;
  }

  /** Error con un mensaje simple. */
  error(mensaje: string, titulo = 'Ocurrió un error'): void {
    void this.mostrar({
      icon: 'error',
      title: titulo,
      text: mensaje,
      confirmButtonText: 'Entendido',
    });
  }

  /**
   * Error proveniente de la API: muestra el mensaje exacto del Backend junto
   * con su código y sugerencia. Si no hay cuerpo de la API (p. ej. servidor
   * caído), muestra un mensaje amigable, nunca detalles técnicos crudos.
   */
  async errorApi(err: unknown, titulo = 'Ocurrió un error', respaldo?: string): Promise<void> {
    const apiError = await leerApiError(err);
    if (apiError) {
      void this.mostrar({
        icon: 'error',
        title: titulo,
        html: this.htmlDeError(apiError),
        confirmButtonText: 'Entendido',
      });
      return;
    }

    const status = (err as { status?: number })?.status;
    const mensaje =
      status === 0
        ? 'No se pudo conectar con el servidor. Verifica tu conexión e inténtalo nuevamente.'
        : respaldo ?? 'Ocurrió un error inesperado. Inténtalo nuevamente.';
    this.error(mensaje, titulo);
  }

  aviso(mensaje: string, titulo = 'Atención'): void {
    void this.mostrar({
      icon: 'info',
      title: titulo,
      text: mensaje,
      confirmButtonText: 'Entendido',
    });
  }

  /** Alerta con contenido HTML enriquecido (p. ej. resultados de reincidencia). */
  avisoHtml(titulo: string, html: string, icono: 'warning' | 'info' = 'info'): void {
    void this.mostrar({
      icon: icono,
      title: titulo,
      html,
      confirmButtonText: 'Entendido',
      confirmButtonColor: icono === 'warning' ? '#b91c1c' : undefined,
    });
  }

  /**
   * Envuelve Swal.fire para elevar el contenedor al top-layer del navegador.
   * Los overlays de Angular Material (CDK v22) usan la API popover y siempre
   * están por encima de cualquier z-index; al promover también la alerta,
   * esta queda por encima de cualquier modal abierto.
   */
  private mostrar(options: SweetAlertOptions): Promise<SweetAlertResult> {
    return Swal.fire({
      ...options,
      willOpen: (popup) => {
        this.sobreModales(popup);
        options.willOpen?.(popup);
      },
    });
  }

  private sobreModales(popup: HTMLElement): void {
    const contenedor = popup.parentElement;
    if (!contenedor) return;
    // Los overlays de Angular Material (CDK v22) viven en el top-layer (popover).
    // Promovemos también el contenedor de SweetAlert2 para que la alerta quede
    // SIEMPRE por encima de cualquier modal abierto, aunque se abra después del modal.
    if ('showPopover' in contenedor && !contenedor.matches(':popover-open')) {
      contenedor.setAttribute('popover', 'manual');
      try {
        (contenedor as HTMLElement & { showPopover(): void }).showPopover();
      } catch {
        // Fallback para entornos sin API popover: z-index muy alto.
        contenedor.style.setProperty('z-index', '2147483647', 'important');
      }
    }
  }

  private htmlDeError(apiError: ApiError): string {
    const partes = [`<p class="swal-mensaje">${escapar(apiError.message)}</p>`];
    if (apiError.suggestion) {
      partes.push(`<p class="swal-sugerencia">${escapar(apiError.suggestion)}</p>`);
    }
    partes.push(`<p class="swal-codigo">Código: ${escapar(apiError.code)}</p>`);
    return partes.join('');
  }
}

function escapar(texto: string): string {
  return texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
