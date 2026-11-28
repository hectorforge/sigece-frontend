import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { NotificacionApi } from '../../../core/services/notificacion-api';
import { AlertService } from '../../../core/services/alert.service';
import {
  NotificacionIncidenteRequestDto,
  NotificacionPruebaRequestDto,
} from '../../../core/models/dtos/notificaciones';
import {
  CANALES_NOTIFICACION,
  CANAL_NOTIFICACION_LABELS,
  CanalNotificacion,
  TIPOS_NOTIFICACION,
  TIPO_NOTIFICACION_LABELS,
  TipoNotificacion,
} from '../../../core/models/enums';
import { VALIDATION_MESSAGES } from '../../../core/utils/validation-messages';

export interface EnviarNotificacionData {
  incidenteId?: string;
  codigoCaso?: string;
  modoPrueba?: boolean;
}

export interface EnviarNotificacionResultado {
  exito: boolean;
}

@Component({
  selector: 'app-enviar-notificacion-dialog',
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
  templateUrl: './enviar-notificacion-dialog.html',
  styleUrl: './enviar-notificacion-dialog.css',
})
export class EnviarNotificacionDialog {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject<MatDialogRef<EnviarNotificacionDialog, EnviarNotificacionResultado>>(MatDialogRef);
  private readonly data = inject<EnviarNotificacionData>(MAT_DIALOG_DATA);
  private readonly notificacionApi = inject(NotificacionApi);
  private readonly alert = inject(AlertService);

  readonly modoPrueba = !!this.data?.modoPrueba;

  readonly canales = CANALES_NOTIFICACION;
  readonly tiposNotificacion = TIPOS_NOTIFICACION;

  readonly canalLabel = (c: string) => CANAL_NOTIFICACION_LABELS[c as never];
  readonly tipoLabel = (t: string) => TIPO_NOTIFICACION_LABELS[t as never];

  readonly enviando = signal(false);

  /* Mensajes exactos del Backend, usados en los mat-error del template. */
  readonly msg = VALIDATION_MESSAGES.notificacion;

  /* Formulario de envío manual a un apoderado de un incidente. */
  readonly form = this.fb.nonNullable.group({
    estudianteId: [null as number | null, [Validators.required]],
    apoderadoId: [null as number | null],
    accionId: [null as number | null],
    plantillaId: [null as number | null],
    tipoNotificacion: ['AVISO_INCIDENCIA', [Validators.required]],
    canal: ['WHATSAPP'],
    destino: ['', [Validators.maxLength(150)]],
    asunto: ['', [Validators.maxLength(150)]],
    mensaje: [''],
  });

  /* Formulario de mensaje de prueba por WhatsApp (solo Administrador). */
  readonly formPrueba = this.fb.nonNullable.group({
    telefonoDestino: ['', [Validators.required, Validators.maxLength(20)]],
    asunto: ['Prueba SIGECE', [Validators.required, Validators.maxLength(150)]],
    mensaje: ['', [Validators.required]],
  });

  get esManual(): boolean {
    return !this.modoPrueba && !!this.data?.incidenteId;
  }

  async enviar(): Promise<void> {
    if (this.modoPrueba) {
      if (this.formPrueba.invalid) {
        this.formPrueba.markAllAsTouched();
        return;
      }
      const dto: NotificacionPruebaRequestDto = {
        telefonoDestino: this.formPrueba.get('telefonoDestino')!.value!.trim(),
        asunto: this.formPrueba.get('asunto')!.value!.trim() || 'Prueba SIGECE',
        mensaje: this.formPrueba.get('mensaje')!.value!.trim(),
      };
      this.enviando.set(true);
      this.notificacionApi.enviarMensajePrueba(dto).subscribe({
        next: () => {
          this.enviando.set(false);
          this.alert.exito('Prueba enviada', 'El mensaje de prueba se procesó correctamente.');
          this.dialogRef.close({ exito: true });
        },
        error: (err) => {
          this.enviando.set(false);
          this.alert.errorApi(err, 'Error al enviar prueba', 'No se pudo enviar el mensaje de prueba.');
        },
      });
      return;
    }

    if (!this.esManual) {
      this.alert.aviso('No hay un incidente seleccionado para enviar la notificación.', 'Atención');
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dto: NotificacionIncidenteRequestDto = {
      estudianteId: this.form.get('estudianteId')!.value!,
      apoderadoId: this.form.get('apoderadoId')!.value || undefined,
      accionId: this.form.get('accionId')!.value || undefined,
      plantillaId: this.form.get('plantillaId')!.value || undefined,
      tipoNotificacion: this.form.get('tipoNotificacion')!.value! as TipoNotificacion,
      canal: (this.form.get('canal')!.value || undefined) as CanalNotificacion | undefined,
      destino: this.form.get('destino')!.value || undefined,
      asunto: this.form.get('asunto')!.value || undefined,
      mensaje: this.form.get('mensaje')!.value || undefined,
    };

    this.enviando.set(true);
    this.notificacionApi.notificarApoderados(this.data.incidenteId!, dto).subscribe({
      next: () => {
        this.enviando.set(false);
        this.dialogRef.close({ exito: true });
      },
      error: (err) => {
        this.enviando.set(false);
        this.alert.errorApi(err, 'Error al enviar notificación', 'No se pudo enviar la notificación.');
      },
    });
  }

  cancelar(): void {
    this.dialogRef.close({ exito: false });
  }
}
