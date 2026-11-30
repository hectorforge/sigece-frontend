import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

import {
  CANAL_NOTIFICACION_LABELS,
  CanalNotificacion,
  ESTADO_ENVIO_LABELS,
  EstadoEnvio,
  TIPO_NOTIFICACION_LABELS,
  TipoNotificacion,
} from '../../../core/models/enums';
import { NotificacionResponseDto } from '../../../core/models/dtos/notificaciones';

/** Datos que llegan desde la pestaña de involucrados del expediente. */
export interface DetalleNotificacionesInvolucradoData {
  involucrado: {
    id: number;
    nombreCompleto: string;
    estudianteId: number | null;
    documentoIdentidad?: string | null;
  };
  codigoCaso?: string;
  notificaciones: NotificacionResponseDto[];
}

@Component({
  selector: 'app-detalle-notificaciones-involucrado-dialog',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    MatButtonModule,
    MatDialogModule,
    MatExpansionModule,
    MatIconModule,
    MatTooltipModule,
  ],
  templateUrl: './detalle-notificaciones-involucrado-dialog.html',
  styleUrl: './detalle-notificaciones-involucrado-dialog.css',
})
export class DetalleNotificacionesInvolucradoDialog {
  private readonly dialogRef = inject<MatDialogRef<DetalleNotificacionesInvolucradoDialog, void>>(MatDialogRef);
  readonly data = inject<DetalleNotificacionesInvolucradoData>(MAT_DIALOG_DATA);

  readonly tipoLabel = (tipo: TipoNotificacion) => TIPO_NOTIFICACION_LABELS[tipo] ?? tipo;
  readonly canalLabel = (canal: CanalNotificacion) => CANAL_NOTIFICACION_LABELS[canal] ?? canal;
  readonly estadoLabel = (estado: EstadoEnvio) => ESTADO_ENVIO_LABELS[estado] ?? estado;

  cerrar(): void {
    this.dialogRef.close();
  }
}
