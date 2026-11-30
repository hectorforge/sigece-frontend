import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

interface EntradaHistorial {
  fechaCambio: string;
  estadoNuevo: string;
}

/** Forma que envía la bitácora de estados del backend (V7). */
interface EntradaBitacora {
  fechaInicio: string;
  estado: string;
  fechaInicioFormato?: string | null;
  motivo?: string | null;
}

interface PasoEstado {
  codigo: string;
  etiqueta: string;
  primeraFecha: string | null;
  veces: number;
  completado: boolean;
  actual: boolean;
}

const ESTADOS = [
  { codigo: 'REGISTRADO', etiqueta: 'Registrado' },
  { codigo: 'EN_INVESTIGACION', etiqueta: 'En investigación' },
  { codigo: 'EN_SEGUIMIENTO', etiqueta: 'En seguimiento' },
  { codigo: 'RESUELTO', etiqueta: 'Resuelto' },
  { codigo: 'CERRADO', etiqueta: 'Cerrado' },
] as const;

const formatoFecha = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'America/Lima',
});

@Component({
  selector: 'app-estado-progress-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './estado-progress-bar.component.html',
  styleUrls: ['./estado-progress-bar.component.css'],
})
export class EstadoProgressBarComponent implements OnChanges {
  @Input() historial: EntradaHistorial[] | null | undefined = null;
  @Input() bitacora: EntradaBitacora[] | null | undefined = null;
  @Input() incidenteEstado: string | null | undefined = null;
  @Input() fechaRegistro: string | null | undefined = null;

  pasos: PasoEstado[] = [];

  ngOnChanges(): void {
    this.pasos = this.construirPasos();
  }

  private construirPasos(): PasoEstado[] {
    // Orden cronológico: así la primera entrada de cada estado es la primera vez real.
    // Se prefiere la bitácora nueva (V7); si aún no hay datos se usa el historial anterior.
    const bitacora: EntradaHistorial[] = (this.bitacora ?? []).map((b) => ({
      fechaCambio: b.fechaInicio,
      estadoNuevo: b.estado,
    }));
    const origen = bitacora.length > 0 ? bitacora : (this.historial ?? []);
    const historial = [...origen].sort(
      (a, b) => new Date(a.fechaCambio).getTime() - new Date(b.fechaCambio).getTime()
    );
    const indiceActual = ESTADOS.findIndex(e => e.codigo === this.incidenteEstado);

    return ESTADOS.map((estado, indice) => {
      const entradas = historial.filter(h => h.estadoNuevo === estado.codigo);

      // REGISTRADO a veces no tiene entrada en el historial: usamos la fecha de registro
      const fechaOrigen =
        entradas[0]?.fechaCambio ??
        (estado.codigo === 'REGISTRADO' ? this.fechaRegistro : null);

      return {
        codigo: estado.codigo,
        etiqueta: estado.etiqueta,
        primeraFecha: fechaOrigen ? formatoFecha.format(new Date(fechaOrigen)) : null,
        veces: entradas.length,
        // Completado si hay registro o si el expediente ya superó este estado
        completado: entradas.length > 0 || (indiceActual > -1 && indice < indiceActual),
        actual: estado.codigo === this.incidenteEstado,
      };
    });
  }
}