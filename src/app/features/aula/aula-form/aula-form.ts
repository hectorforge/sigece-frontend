import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, filter, map, of, switchMap } from 'rxjs';
import { AlertService } from '../../../core/services/alert.service';
import { mensajeDeError } from '../../../core/utils/api-error';
import { VALIDATION_MESSAGES } from '../../../core/utils/validation-messages';
import { ApiResponse } from '../../../core/models/dtos/common';
import { AulaApi } from '../../../core/services/aula-api';
import { UsuarioApi } from '../../../core/services/usuario-api';
import { NIVELES, Nivel } from '../../../core/models/enums';
import { AulaRequestDto } from '../../../core/models/dtos/aulas';
import { UsuarioMantenimientoResponseDto } from '../../../core/models/dtos/usuarios';

export interface AulaDataDialog {
  nivel?: Nivel;
  grado?: string;
  seccion?: string;
  anioEscolar?: number;
}

@Component({
  selector: 'app-aula-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './aula-form.html',
  styleUrl: './aula-form.css',
})
export class AulaForm {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(AulaApi);
  private readonly usuarioApi = inject(UsuarioApi);
  private readonly ref = inject(MatDialogRef<AulaForm>);
  private readonly alert = inject(AlertService);
  readonly datos = inject<AulaDataDialog | null>(MAT_DIALOG_DATA);

  readonly niveles = NIVELES;
  readonly anioActual = new Date().getFullYear();

  /* Mensajes exactos del Backend, usados en los mat-error del template. */
  readonly msg = VALIDATION_MESSAGES.aula;

  guardando = signal(false);
  backendError = signal<string | null>(null);

  tutorSeleccionado = signal<UsuarioMantenimientoResponseDto | null>(null);

  form = this.fb.group({
    nivel: [(this.datos?.nivel ?? 'SECUNDARIA') as Nivel, [Validators.required]],
    grado: [
      this.datos?.grado ?? '',
      [Validators.required, Validators.maxLength(20)],
    ],
    seccion: [
      this.datos?.seccion ?? '',
      [Validators.required, Validators.maxLength(10)],
    ],
    anioEscolar: [
      this.datos?.anioEscolar ?? this.anioActual,
      [Validators.required, Validators.min(2000), Validators.max(2100)],
    ],
    tutor: new FormControl<string | UsuarioMantenimientoResponseDto | null>(''),
  });

  tutoresResultados = toSignal(
    this.form.controls.tutor.valueChanges.pipe(
      debounceTime(300),
      filter((v): v is string => typeof v === 'string' && v.trim().length >= 2),
      switchMap((v) =>
        this.usuarioApi
          .buscar({
            termino: v.trim(),
            activo: true,
            page: 0,
            size: 8,
          })
          .pipe(
            map((r) => r.content),
            catchError(() => of([] as UsuarioMantenimientoResponseDto[]))
          )
      )
    ),
    { initialValue: [] as UsuarioMantenimientoResponseDto[] }
  );

  constructor() {
    // Si el usuario vuelve a escribir en el input, se descarta el tutor seleccionado previamente
    this.form.controls.tutor.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((v) => {
        if (typeof v === 'string') {
          this.tutorSeleccionado.set(null);
        }
      });
  }

  mostrarTutor = (u: string | UsuarioMantenimientoResponseDto | null): string => {
    if (!u || typeof u === 'string') return '';
    return `${u.apellidos}, ${u.nombres} (DNI: ${u.dni})`;
  };

  limpiarTutor(e: MouseEvent): void {
    e.stopPropagation();
    this.form.controls.tutor.setValue('');
    this.tutorSeleccionado.set(null);
  }

  guardar(): void {
    this.backendError.set(null);

    const valorTutorInput = this.form.controls.tutor.value;
    if (typeof valorTutorInput === 'string' && valorTutorInput.trim().length > 0 && !this.tutorSeleccionado()) {
      this.form.controls.tutor.setErrors({ noSeleccionado: true });
      this.form.controls.tutor.markAsTouched();
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    const v = this.form.getRawValue();
    const tutor = this.tutorSeleccionado();

    const dto: AulaRequestDto = {
      nivel: v.nivel!,
      grado: v.grado!.trim(),
      seccion: v.seccion!.trim().toUpperCase(),
      anioEscolar: v.anioEscolar!,
      tutorId: tutor ? tutor.id : null,
    };

    this.api.registrarAula(dto).subscribe({
      next: () => {
        this.guardando.set(false);
        this.alert.exito('¡Aula Registrada!', `El aula ${dto.grado}° "${dto.seccion}" (${dto.nivel}) fue creada exitosamente.`);
        this.ref.close(true);
      },
      error: (err: HttpErrorResponse) => {
        this.guardando.set(false);
        this.manejarError(err);
      },
    });
  }

  async cancelar(): Promise<void> {
    if (this.form.dirty) {
      const confirmar = await this.alert.confirmarPeligro(
        '¿Deseas salir?',
        'Tienes cambios sin guardar que se perderán.',
        'Sí, salir',
      );
      if (confirmar) this.ref.close(false);
    } else {
      this.ref.close(false);
    }
  }

  private manejarError(err: HttpErrorResponse): void {
    const body = err.error as Partial<ApiResponse<unknown>> | null;
    const errores = body?.error?.details;

    if (errores && typeof errores === 'object') {
      for (const [campo, mensaje] of Object.entries(errores)) {
        const control = this.form.get(campo);
        if (control) {
          control.setErrors({ backend: mensaje });
          control.markAsTouched();
        }
      }
    }

    const mensajeGeneral = mensajeDeError(err, 'Ocurrió un error al registrar el aula.');
    this.backendError.set(mensajeGeneral);
    this.alert.error(mensajeGeneral, 'Error al registrar');
  }

  errorBackend(campo: string): string | null {
    return this.form.get(campo)?.getError('backend') ?? null;
  }
}