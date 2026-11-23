import { Component, input } from '@angular/core';
import { GRAVEDAD_COLORES, GRAVEDAD_LABELS, Gravedad } from '../../core/models/enums';

/** Chip visual del nivel de gravedad, con etiqueta y color centralizados. */
@Component({
  selector: 'app-gravedad-chip',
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
export class GravedadChip {
  valor = input.required<Gravedad>();
  color = () => GRAVEDAD_COLORES[this.valor()];
  etiqueta = () => GRAVEDAD_LABELS[this.valor()];
}
