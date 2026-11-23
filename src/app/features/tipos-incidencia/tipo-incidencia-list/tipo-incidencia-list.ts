import { Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, debounceTime, of, switchMap, tap } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltip } from '@angular/material/tooltip';

import { Auth } from '../../../core/auth/auth';
import {
  CATEGORIAS_SISEVE,
  CATEGORIA_SISEVE_LABELS,
  CategoriaSiseve,
  GRAVEDADES,
  GRAVEDAD_LABELS,
  Gravedad,
} from '../../../core/models/enums';
import {
  TipoIncidenciaFiltroRequestDto,
  TipoIncidenciaResponseDto,
} from '../../../core/models/dtos/tipos-incidencia';
import { TipoIncidenciaApi } from '../../../core/services/tipo-incidencia-api';
import { AlertService } from '../../../core/services/alert.service';
import { mensajeDeError } from '../../../core/utils/api-error';
import { TipoIncidenciaForm } from '../tipo-incidencia-form/tipo-incidencia-form';
import { GravedadChip } from '../../../shared/gravedad-chip/gravedad-chip';

/** Catálogo institucional de tipos de incidencia homologados con SíSeVe (CU08/CU09). */
@Component({
  selector: 'app-tipo-incidencia-list',
  imports: [
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    GravedadChip,
    MatTooltip,
  ],
  templateUrl: './tipo-incidencia-list.html',
  styleUrl: './tipo-incidencia-list.css',
})
export class TipoIncidenciaList {
  private readonly api = inject(TipoIncidenciaApi);
  private readonly dialog = inject(MatDialog);
  private readonly auth = inject(Auth);
  private readonly alert = inject(AlertService);

  readonly categorias = CATEGORIAS_SISEVE;
  readonly categoriaLabels = CATEGORIA_SISEVE_LABELS;
  readonly gravedades = GRAVEDADES;
  readonly gravedadLabels = GRAVEDAD_LABELS;
  readonly columnas = ['nombre', 'categoria', 'gravedad', 'descripcion', 'estado', 'acciones'];

  readonly puedeEditar = this.auth.tieneRol(['ROLE_ADMINISTRADOR']);

  readonly filtro = signal<TipoIncidenciaFiltroRequestDto>({
    termino: '',
    categoriaSiseve: null,
    gravedadBase: null,
    page: 0,
    size: 10,
  });

  private readonly recarga = signal(0);
  readonly cargando = signal(false);

  readonly resultado = toSignal(
    combineLatest([toObservable(this.filtro), toObservable(this.recarga)]).pipe(
      debounceTime(300),
      tap(() => this.cargando.set(true)),
      switchMap(([f]) =>
        this.api.buscar(f).pipe(
          catchError(() => {
            this.alert.error('No se pudo cargar el catálogo de tipos de incidencia.');
            return of({ content: [] as TipoIncidenciaResponseDto[], totalElements: 0 });
          }),
        ),
      ),
      tap(() => this.cargando.set(false)),
    ),
    { initialValue: null },
  );

  obtenerCategoriaLabel(categoria: CategoriaSiseve | string | null | undefined): string {
    if (!categoria) return '—';
    return this.categoriaLabels[categoria as CategoriaSiseve] ?? categoria.replaceAll('_', ' ');
  }

  cambiarTexto(valor: string): void {
    this.filtro.update((f) => ({ ...f, termino: valor, page: 0 }));
  }

  cambiarCategoria(valor: CategoriaSiseve | ''): void {
    this.filtro.update((f) => ({ ...f, categoriaSiseve: valor || null, page: 0 }));
  }

  cambiarGravedad(valor: Gravedad | ''): void {
    this.filtro.update((f) => ({ ...f, gravedadBase: valor || null, page: 0 }));
  }

  paginar(e: PageEvent): void {
    this.filtro.update((f) => ({ ...f, page: e.pageIndex, size: e.pageSize }));
  }

  abrirForm(tipo: TipoIncidenciaResponseDto | null): void {
    this.dialog
      .open(TipoIncidenciaForm, { width: '560px', data: tipo })
      .afterClosed()
      .subscribe((ok) => {
        if (ok) this.recarga.update((n) => n + 1);
      });
  }

  async alternar(t: TipoIncidenciaResponseDto): Promise<void> {
    const accion = t.activo ? 'desactivar' : 'reactivar';

    const confirmado = t.activo
      ? await this.alert.confirmarPeligro(
          `¿Desactivar tipo "${t.nombre}"?`,
          'El tipo ya no estará disponible para registrar nuevos incidentes, pero se conservará en el historial.',
          'Sí, desactivar',
        )
      : await this.alert.confirmar(
          `¿Reactivar tipo "${t.nombre}"?`,
          'El tipo volverá a estar habilitado para la clasificación de incidencias.',
          'Sí, reactivar',
        );

    if (!confirmado) return;

    const req$ = t.activo ? this.api.desactivar(t.id) : this.api.reactivar(t.id);
    req$.subscribe({
      next: () => {
        this.alert.exito(
          t.activo ? 'Tipo desactivado' : 'Tipo reactivado',
          `"${t.nombre}" fue ${t.activo ? 'desactivado' : 'reactivado'} correctamente.`,
        );
        this.recarga.update((n) => n + 1);
      },
      error: (err) => {
        this.alert.error(mensajeDeError(err, `No se pudo ${accion} el tipo de incidencia.`), 'Error al cambiar estado');
      },
    });
  }
}
