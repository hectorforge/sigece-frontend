import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-estado-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './estado-timeline.component.html',
  styleUrls: ['./estado-timeline.component.css']
})
export class EstadoTimelineComponent implements OnInit {
  // Estados posibles en orden de flujo segun el enum EstadoIncidente
  estados: string[] = [
    'REGISTRADO',
    'EN_INVESTIGACION', 
    'EN_SEGUIMIENTO',
    'RESUELTO',
    'CERRADO'
  ];

  @Input() historial!: Array<{fechaCambio: string; estadoNuevo: string; usuarioCambio: number | null}> | null;
  @Input() incidenteEstado!: string | null;
  @Input() bitacora!: Array<{fechaInicio: string; estado: string; fechaInicioFormato: string; usuarioCambio: number | null}> | null;

  formattedDates: Map<string, string> = new Map();

  ngOnInit(): void {
    // Formatear todas las fechas del historial principal: dd MMMM yyyy HH:mm
    this.estados.forEach((estado) => {
      const historyEntry = this.historial?.find(h => h.estadoNuevo === estado);
      if (historyEntry && historyEntry.fechaCambio) {
        const date = new Date(historyEntry.fechaCambio);
        const dia = String(date.getDate()).padStart(2, '0');
        const mes = date.toLocaleString('default', { month: 'long' }).substring(0, 3).toUpperCase();
        const anio = date.getFullYear();
        const horas = String(date.getHours()).padStart(2, '0');
        const minutos = String(date.getMinutes()).padStart(2, '0');
        this.formattedDates.set(estado, `${dia} ${mes} ${anio} ${horas}:${minutos}`);
      } else {
        this.formattedDates.set(estado, 'Nunca');
      }
    });

    // Formatear fechas de la bitácora: DD/MM/YY HH:MM (mostrar debajo de cada estado)
    this.bitacora?.forEach(entry => {
      // Ya viene formateado como DD/MM/YY HH:MM desde el backend
      // Podemos mostrarlo en un tooltip o debajo
      this.formattedDates.set(entry.estado, entry.fechaInicioFormato || '—');
    });
  }

  /**
   * Determina si un estado es "pasado" (el incidente ya estuvo en él)
   * Basado en el historial principal
   */
  estaPasado(estado: string): boolean {
    return this.historial?.some(h => h.estadoNuevo === estado) ?? false;
  }

  /**
   * Determina si un estado es el estado actual
   */
  esActual(estado: string): boolean {
    return this.incidenteEstado === estado;
  }

  /**
   * Obtiene la fecha formateada DD/MM/YY HH:MM para un estado
   * Prioriza la bitácora, si no hay, usa el historial
   */
  obtenerFechaFormateada(estado: string): string {
    // Primero intentar de la bitácora (formato DD/MM/YY HH:MM)
    const bitacoraEntry = this.bitacora?.find(b => b.estado === estado);
    if (bitacoraEntry && bitacoraEntry.fechaInicioFormato) {
      return bitacoraEntry.fechaInicioFormato;
    }
    // Fallback al historial principal (formato dd MMMM yyyy HH:mm)
    const historyEntry = this.historial?.find(h => h.estadoNuevo === estado);
    if (historyEntry && historyEntry.fechaCambio) {
      const date = new Date(historyEntry.fechaCambio);
      const dia = String(date.getDate()).padStart(2, '0');
      const mes = date.toLocaleString('default', { month: 'long' }).substring(0, 3).toUpperCase();
      const anio = date.getFullYear();
      const horas = String(date.getHours()).padStart(2, '0');
      const minutos = String(date.getMinutes()).padStart(2, '0');
      return `${dia} ${mes} ${anio} ${horas}:${minutos}`;
    }
    return '—';
  }
}