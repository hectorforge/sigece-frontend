import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { debounceTime, switchMap } from 'rxjs';

import {
  ESTADOS_INCIDENTE,
  ESTADO_INCIDENTE_LABELS,
  GRAVEDADES,
  GRAVEDAD_LABELS,
} from '../../../core/models/enums';
import { IncidenteFiltroRequestDto } from '../../../core/models/dtos/incidentes';
import { FormatoReporte } from '../../../core/models/dtos/reportes';
import { IncidenteApi } from '../../../core/services/incidente-api';
import { ReporteApi } from '../../../core/services/reporte-api';
import { AlertService } from '../../../core/services/alert.service';
import { mensajeDeError } from '../../../core/utils/api-error';
import { EstadoChip } from '../../../shared/estado-chip/estado-chip';
import { GravedadChip } from '../../../shared/gravedad-chip/gravedad-chip';
import { Auth } from '../../../core/auth/auth';

/** Bandeja de incidencias con filtros, paginación y exportación del Libro Oficial. */
@Component({
  selector: 'app-incidencia-list',
  imports: [
    DatePipe,
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatMenuModule,
    GravedadChip,
    EstadoChip,
  ],
  templateUrl: './incidencia-list.html',
  styleUrl: './incidencia-list.css',
})
export class IncidenciaList {
  private readonly api = inject(IncidenteApi);
  private readonly reporteApi = inject(ReporteApi);
  private readonly alert = inject(AlertService);
  private readonly router = inject(Router);
  private readonly auth = inject(Auth);

  readonly gravedades = GRAVEDADES;
  readonly gravedadLabels = GRAVEDAD_LABELS;
  readonly estados = ESTADOS_INCIDENTE;
  readonly estadoLabels = ESTADO_INCIDENTE_LABELS;

  readonly columnas = ['codigo', 'fecha', 'estudiantes', 'tipo', 'gravedad', 'estado', 'responsable', 'acciones'];

  readonly puedeEditar = this.auth.tieneRol(['ROLE_TUTOR', 'ROLE_PSICOLOGO']);
  readonly esAdmin = this.auth.tieneRol(['ROLE_ADMINISTRADOR']);
  readonly exportandoLibro = signal(false);

  readonly anioActual = new Date().getFullYear();
  readonly filtrarPorAnio = signal(true);
  readonly anioFiltro = signal(this.anioActual);

  readonly filtro = signal<IncidenteFiltroRequestDto>({
    termino: '',
    gravedad: '',
    estado: '',
    fechaDesde: `${this.anioActual}-01-01`,
    fechaHasta: `${this.anioActual}-12-31`,
    page: 0,
    size: 10,
  });

  readonly resultado = toSignal(
    toObservable(this.filtro).pipe(
      debounceTime(300),
      switchMap((f) => this.api.buscar(f)),
    ),
    { initialValue: null },
  );

  cambiar(parcial: Partial<IncidenteFiltroRequestDto>): void {
    this.filtro.update((f) => ({ ...f, ...parcial, page: 0 }));
  }

  toggleFiltroAnio(activo: boolean): void {
    this.filtrarPorAnio.set(activo);
    if (activo) {
      this.aplicarAnio(this.anioFiltro());
    } else {
      this.cambiar({ fechaDesde: '', fechaHasta: '' });
    }
  }

  cambiarAnio(valor: string): void {
    const anio = parseInt(valor, 10);
    if (!isNaN(anio) && anio >= 2000 && anio <= 2100) {
      this.anioFiltro.set(anio);
      if (this.filtrarPorAnio()) this.aplicarAnio(anio);
    }
  }

  private aplicarAnio(anio: number): void {
    this.cambiar({ fechaDesde: `${anio}-01-01`, fechaHasta: `${anio}-12-31` });
  }

  paginar(e: PageEvent): void {
    this.filtro.update((f) => ({ ...f, page: e.pageIndex, size: e.pageSize }));
  }

  abrir(id: string): void {
    this.router.navigate(['/incidencias', id]);
  }

  exportarLibro(formato: FormatoReporte = 'PDF'): void {
    if (!this.esAdmin || this.exportandoLibro()) return;

    this.exportandoLibro.set(true);
    this.reporteApi.exportarLibroIncidencias(formato, false).subscribe({
      next: () => {
        this.exportandoLibro.set(false);
        this.alert.exito('Libro descargado', `El Libro Oficial de Incidencias en ${formato} se generó correctamente.`);
      },
      error: (err) => {
        this.exportandoLibro.set(false);
        this.alert.error(mensajeDeError(err, `No se pudo generar el Libro de Incidencias en ${formato}.`), 'Error al exportar');
      },
    });
  }
}
