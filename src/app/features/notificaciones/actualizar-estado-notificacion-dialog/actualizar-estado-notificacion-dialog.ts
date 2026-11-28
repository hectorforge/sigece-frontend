import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { AlertService } from '../../../core/services/alert.service';
import { EstadoEnvioRequestDto } from '../../../core/models/dtos/notificaciones';
import { ESTADOS_ENVIO, ESTADO_ENVIO_LABELS, EstadoEnvio } from '../../../core/models/enums';
import { VALIDATION_MESSAGES } from '../../../core/utils/validation-messages';

export interface ActualizarEstadoNotificacionData {
  notificacion: {
    id: number;
    estadoEnvio: EstadoEnvio;
    detalleResultado: string | null;
    apoderadoNombre: string | null;
  };
}

export interface ActualizarEstadoNotificacionResultado {
  dto: EstadoEnvioRequestDto;
}

@Component({
  selector: 'app-actualizar-estado-notificacion-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './actualizar-estado-notificacion-dialog.html',
  styleUrl: './actualizar-estado-notificacion-dialog.css',
})
export class ActualizarEstadoNotificacionDialog {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject<MatDialogRef<ActualizarEstadoNotificacionDialog, ActualizarEstadoNotificacionResultado | undefined>>(MatDialogRef);
  private readonly data = inject<ActualizarEstadoNotificacionData>(MAT_DIALOG_DATA);
  private readonly alert = inject(AlertService);

  readonly notificacion = this.data.notificacion;
  readonly estados = ESTADOS_ENVIO;
  readonly estadoLabel = (e: EstadoEnvio) => ESTADO_ENVIO_LABELS[e];

  /* Mensajes exactos del Backend, usados en los mat-error del template. */
  readonly msg = VALIDATION_MESSAGES.notificacion;

  readonly guardando = signal(false);

  readonly form = this.fb.nonNullable.group({
    estadoEnvio: [this.notificacion.estadoEnvio, [Validators.required]],
    detalleResultado: [this.notificacion.detalleResultado ?? '', [Validators.maxLength(500)]],
    idTransaccionExterno: ['', [Validators.maxLength(150)]],
  });

  actualizar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const dto: EstadoEnvioRequestDto = {
      estadoEnvio: this.form.get('estadoEnvio')!.value!,
      detalleResultado: this.form.get('detalleResultado')!.value!.trim() || undefined,
      idTransaccionExterno: this.form.get('idTransaccionExterno')!.value!.trim() || undefined,
    };
    this.dialogRef.close({ dto });
  }

  cancelar(): void {
    this.dialogRef.close(undefined);
  }
}
