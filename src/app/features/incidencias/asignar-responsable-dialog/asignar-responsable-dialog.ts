import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { catchError, debounceTime, map, of, startWith, switchMap } from 'rxjs';

import { UsuarioApi } from '../../../core/services/usuario-api';
import { UsuarioMantenimientoResponseDto } from '../../../core/models/dtos/usuarios';
import { AsignarResponsableRequestDto } from '../../../core/models/dtos/incidentes';

const seleccionValida = (c: AbstractControl) =>
  typeof c.value === 'object' && c.value ? null : { seleccion: true };

/** Diálogo de asignación o reasignación del responsable de un caso. */
@Component({
  selector: 'app-asignar-responsable-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './asignar-responsable-dialog.html',
  styleUrl: './asignar-responsable-dialog.css',
})
export class AsignarResponsableDialog {
  private readonly fb = inject(FormBuilder);
  private readonly usuarioApi = inject(UsuarioApi);
  private readonly ref = inject(MatDialogRef<AsignarResponsableDialog, AsignarResponsableRequestDto>);
  readonly data = inject<{ esReasignacion: boolean }>(MAT_DIALOG_DATA);

  readonly form = this.fb.nonNullable.group({
    usuario: [null as UsuarioMantenimientoResponseDto | string | null, [Validators.required, seleccionValida]],
    motivo: [''],
  });

  readonly opciones = toSignal(
    this.form.controls.usuario.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      map((v) => (typeof v === 'string' ? v.trim() : '')),
      switchMap((termino) => {
        if (!termino) return of([] as UsuarioMantenimientoResponseDto[]);
        return this.usuarioApi.buscar({ termino, activo: true, page: 0, size: 5 }).pipe(
          map((r) => r.content),
          catchError(() => of([] as UsuarioMantenimientoResponseDto[])),
        );
      }),
    ),
    { initialValue: [] as UsuarioMantenimientoResponseDto[] },
  );

  mostrar = (u: UsuarioMantenimientoResponseDto | string | null): string =>
    u && typeof u === 'object' ? `${u.apellidos}, ${u.nombres} (${u.dni})` : '';

  confirmar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const val = this.form.getRawValue();
    const usuario = val.usuario as UsuarioMantenimientoResponseDto;
    this.ref.close({
      responsableId: usuario.id,
      motivo: val.motivo.trim() || undefined,
    });
  }
}
