import { Component, input } from '@angular/core';
import { ESTADO_INCIDENTE_COLORES, ESTADO_INCIDENTE_LABELS, EstadoIncidente } from '../../core/models/enums';

/** Chip visual del estado de un incidente, con etiqueta y color centralizados. */
@Component({
  selector: 'app-estado-chip',
  template: `<span class="chip" [style.background]="color()">{{ etiqueta() }}</span>`,
  styles: `
    .chip {
      color: #fff;
      padding: 2px 10px;
      border-radius: var(--sigece-radius-full);
      font-size: var(--sigece-font-size-xs);
      font-weight: var(--sigece-font-weight-medium);
      white-space: nowrap;
    }
  `,
})
export class EstadoChip {
  valor = input.required<EstadoIncidente>();
  color = () => ESTADO_INCIDENTE_COLORES[this.valor()];
  etiqueta = () => ESTADO_INCIDENTE_LABELS[this.valor()];
}
