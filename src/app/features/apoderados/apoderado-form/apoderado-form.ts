import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ApoderadoResponseDto, ApoderadoRequestDto } from '../../../core/models/dtos/apoderados';
import { TIPOS_DOCUMENTO, TipoDocumento } from '../../../core/models/enums';
import { ApoderadoApi } from '../../../core/services/apoderado-api';
import { AlertService } from '../../../core/services/alert.service';
import { mensajeDeError } from '../../../core/utils/api-error';
import { VALIDATION_MESSAGES } from '../../../core/utils/validation-messages';
import { ApiResponse } from '../../../core/models/dtos/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-apoderado-form',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, MatIconModule],
  templateUrl: './apoderado-form.html',
  styleUrl: './apoderado-form.css',
})
export class ApoderadoForm {
  private fb = inject(FormBuilder);
  private api = inject(ApoderadoApi);
  private ref = inject(MatDialogRef<ApoderadoForm>);
  private alert = inject(AlertService);
  datos = inject<ApoderadoResponseDto | null>(MAT_DIALOG_DATA);

  readonly tipos = TIPOS_DOCUMENTO;
  guardando = signal(false);
  backendError = signal<string | null>(null);

  /* Mensajes exactos del Backend, usados en los mat-error del template. */
  readonly msg = VALIDATION_MESSAGES.apoderado;

  form = this.fb.nonNullable.group({
    nombres: [this.datos?.nombres ?? '', [Validators.required, Validators.maxLength(100)]],
    apellidos: [this.datos?.apellidos ?? '', [Validators.required, Validators.maxLength(100)]],
    tipoDocumento: [(this.datos?.tipoDocumento ?? 'DNI') as TipoDocumento, Validators.required],
    numeroDocumento: [this.datos?.numeroDocumento ?? '', [Validators.required, Validators.minLength(8), Validators.maxLength(15)]],
    telefono: [this.datos?.telefono ?? '', [Validators.required, Validators.maxLength(20)]],
    correo: [this.datos?.correo ?? '', [Validators.email, Validators.maxLength(150)]],
  });

  constructor() {
    if (this.datos) {
      ['nombres', 'apellidos', 'tipoDocumento', 'numeroDocumento'].forEach(c => this.form.get(c)!.disable());
    }
  }

  guardar() {
    this.backendError.set(null);
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true);
    const v = this.form.getRawValue();
    const dto: ApoderadoRequestDto = { ...v, correo: v.correo || null };
    const req$ = this.datos ? this.api.actualizarContacto(this.datos.id, dto) : this.api.registrar(dto);

    req$.subscribe({
      next: () => {
        this.guardando.set(false);
        this.alert.exito('¡Éxito!', 'Apoderado guardado correctamente');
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
      if (confirmar) this.ref.close();
    } else {
      this.ref.close();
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

    const mensajeGeneral = mensajeDeError(err, 'Ocurrió un error al guardar el apoderado');
    this.backendError.set(mensajeGeneral);
    this.alert.error(mensajeGeneral, 'Atención');
  }

  errorBackend(campo: string): string | null {
    return this.form.get(campo)?.getError('backend') ?? null;
  }
}