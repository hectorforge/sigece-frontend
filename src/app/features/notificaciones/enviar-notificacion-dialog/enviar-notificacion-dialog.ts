import { CommonModule } from '@angular/common';
import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { NotificacionApi } from '../../../core/services/notificacion-api';
import { ApoderadoApi } from '../../../core/services/apoderado-api';
import { IncidenteApi } from '../../../core/services/incidente-api';
import { AccionSeguimientoApi } from '../../../core/services/accion-seguimiento-api';
import { AlertService } from '../../../core/services/alert.service';
import {
  NotificacionIncidenteRequestDto,
  NotificacionPruebaRequestDto,
} from '../../../core/models/dtos/notificaciones';
import { AccionSeguimientoResponseDto } from '../../../core/models/dtos/seguimiento';
import { ApoderadoResponseDto as ApoderadoDto } from '../../../core/models/dtos/apoderados';
import {
  TIPOS_NOTIFICACION,
  TIPO_NOTIFICACION_LABELS,
  TipoNotificacion,
} from '../../../core/models/enums';
import { VALIDATION_MESSAGES } from '../../../core/utils/validation-messages';

export interface EnviarNotificacionData {
  incidenteId?: string;
  codigoCaso?: string;
  modoPrueba?: boolean;
  /** ID del involucrado seleccionado desde el expediente (se usa para cargar sus apoderados). */
  involucradoId?: number;
  /** Nombre del involucrado seleccionado (solo para mostrar el contexto en el diálogo). */
  involucradoNombre?: string;
  /** ID del estudiante asociado al involucrado seleccionado (si ya se conoce). */
  estudianteId?: number;
}

export interface EnviarNotificacionResultado {
  exito: boolean;
}

/** Parámetro de una plantilla de notificación. */
interface ParametroPlantilla {
  /** Placeholder que usa la plantilla: "1", "2", "3"... */
  clave: string;
  etiqueta: string;
  /** Tipo de input; `textarea` para el mensaje libre. */
  tipo?: 'text' | 'date' | 'time' | 'datetime-local' | 'textarea';
  /** Cuando viene informado, el valor se completa solo desde el expediente. */
  origen?: 'estudiante' | 'codigoCaso';
}

/** Parámetro automático ya resuelto, solo para mostrarlo en modo lectura. */
interface ParametroAuto extends ParametroPlantilla {
  valor: string;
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
export class EnviarNotificacionDialog implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject<MatDialogRef<EnviarNotificacionDialog, EnviarNotificacionResultado>>(MatDialogRef);
  private readonly data = inject<EnviarNotificacionData>(MAT_DIALOG_DATA);
  private readonly notificacionApi = inject(NotificacionApi);
  private readonly apoderadoApi = inject(ApoderadoApi);
  private readonly incidenteApi = inject(IncidenteApi);
  private readonly accionApi = inject(AccionSeguimientoApi);
  private readonly alert = inject(AlertService);

  readonly modoPrueba = !!this.data?.modoPrueba;

  readonly tiposNotificacion = TIPOS_NOTIFICACION;

  /**
   * Parámetros que recibe cada plantilla, en el mismo orden que usa el backend
   * (NotificacionServiceImpl.construirVariablesBase / construirParametrosMeta).
   *
   * - `origen: 'estudiante'` y `origen: 'codigoCaso'` se completan solos con el
   *   involucrado y el expediente actual; no se piden al usuario.
   * - Los demás son los únicos campos editables del formulario.
   */
  readonly parametrosPorTipo: Record<string, ParametroPlantilla[]> = {
    'AVISO_INCIDENCIA': [
      { clave: '1', etiqueta: 'Nombre del estudiante', origen: 'estudiante' },
      { clave: '2', etiqueta: 'Código del caso', origen: 'codigoCaso' },
      { clave: '3', etiqueta: 'Nivel de gravedad', tipo: 'text' },
    ],
    'CITACION': [
      { clave: '1', etiqueta: 'Nombre del estudiante', origen: 'estudiante' },
      { clave: '2', etiqueta: 'Fecha y hora', tipo: 'datetime-local' },
      { clave: '3', etiqueta: 'Motivo', tipo: 'text' },
    ],
    'ENTREVISTA': [
      { clave: '1', etiqueta: 'Nombre del estudiante', origen: 'estudiante' },
      { clave: '2', etiqueta: 'Fecha', tipo: 'date' },
      { clave: '3', etiqueta: 'Hora', tipo: 'time' },
    ],
    'CIERRE_CASO': [
      { clave: '1', etiqueta: 'Código del caso', origen: 'codigoCaso' },
      { clave: '2', etiqueta: 'Nombre del estudiante', origen: 'estudiante' },
    ],
    'COMUNICADO_GENERAL': [
      { clave: '1', etiqueta: 'Código del caso', origen: 'codigoCaso' },
      { clave: '2', etiqueta: 'Nombre del estudiante', origen: 'estudiante' },
      { clave: '3', etiqueta: 'Mensaje', tipo: 'textarea' },
    ],
  };

  /** Nombre del estudiante/involucrado, tomado del expediente actual. */
  readonly nombreEstudiante = signal('');

  /** Parámetros editables del tipo de plantilla seleccionado. */
  readonly parametros = signal<ParametroPlantilla[]>([]);

  /** Parámetros que se completan automáticamente (estudiante y código de caso). */
  readonly parametrosAuto = signal<ParametroAuto[]>([]);

  readonly tipoLabel = (t: string) => TIPO_NOTIFICACION_LABELS[t as never];

  readonly enviando = signal(false);

  /** Apoderados del estudiante seleccionado */
  readonly apoderados = signal<ApoderadoDto[]>([]);
  readonly cargandoApoderados = signal(false);

  /** Acciones de seguimiento del expediente (requeridas por CITACION y ENTREVISTA). */
  readonly acciones = signal<AccionSeguimientoResponseDto[]>([]);
  readonly cargandoAcciones = signal(false);

  /* Mensajes exactos del Backend, usados en los mat-error del template. */
  readonly msg = VALIDATION_MESSAGES.notificacion;

  /* Formulario de envío manual a un apoderado de un incidente. */
  readonly form = this.fb.nonNullable.group({
    estudianteId: [this.data?.estudianteId ?? null as number | null, [Validators.required]],
    apoderadoId: [null as number | null, [Validators.required]],
    tipoNotificacion: ['COMUNICADO_GENERAL', [Validators.required]],
    accionId: [null as number | null],
    asunto: ['', [Validators.maxLength(150)]],
  }) as any;

  /* Formulario de mensaje de prueba por WhatsApp (solo Administrador). */
  readonly formPrueba = this.fb.nonNullable.group({
    telefonoDestino: ['', [Validators.required, Validators.maxLength(20)]],
    asunto: ['Prueba SIGECE', [Validators.required, Validators.maxLength(150)]],
    mensaje: ['', [Validators.required]],
  });

  get esManual(): boolean {
    return !this.modoPrueba && !!this.data?.incidenteId;
  }

  /** El backend exige una acción asociada para CITACION y ENTREVISTA. */
  get requiereAccion(): boolean {
    const tipo = this.form.get('tipoNotificacion')?.value;
    return tipo === 'CITACION' || tipo === 'ENTREVISTA';
  }

  ngOnInit(): void {
    // El nombre del estudiante sale del involucrado que abrió el diálogo.
    this.nombreEstudiante.set((this.data?.involucradoNombre ?? '').trim());

    // Inicializar parámetros para el tipo por defecto
    this.ajustarCampos();

    // Reactividad: cuando cambie el tipo de notificación, ajustar campos
    this.form.get('tipoNotificacion')?.valueChanges.subscribe((tipo: string) => {
      this.ajustarCampos();
    });

    // Cargar los apoderados del estudiante del involucrado que abrió el diálogo.
    this.cargarApoderadosDelInvolucrado();

    // Cargar las acciones del expediente para asociarlas a citaciones/entrevistas.
    this.cargarAcciones();
  }

  private cargarAcciones(): void {
    const incidenteId = this.data?.incidenteId;
    if (!incidenteId) {
      return;
    }

    this.cargandoAcciones.set(true);
    this.accionApi.listarPorIncidente(incidenteId).subscribe({
      next: (data) => {
        this.acciones.set(data ?? []);
        this.cargandoAcciones.set(false);
      },
      error: () => {
        this.acciones.set([]);
        this.cargandoAcciones.set(false);
      },
    });
  }

  /**
   * Lista los apoderados del involucrado seleccionado.
   *
   * El expediente ya conoce el estudiante asociado al involucrado, así que se
   * usa directamente su ID. Solo si no viene ese dato se resuelve consultando
   * la lista de involucrados del incidente (fallback).
   */
  private cargarApoderadosDelInvolucrado(): void {
    const estudianteId = this.data?.estudianteId;
    if (estudianteId) {
      this.form.patchValue({ estudianteId });
      this.cargarApoderados(estudianteId);
      return;
    }

    const incidenteId = this.data?.incidenteId;
    const involucradoId = this.data?.involucradoId;
    if (!incidenteId || !involucradoId) {
      return;
    }

    this.cargandoApoderados.set(true);
    this.incidenteApi.listarInvolucrados(incidenteId).subscribe({
      next: (involucrados) => {
        const involucrado = (involucrados ?? []).find((i) => i.id === involucradoId) ?? null;
        const estudianteResuelto = involucrado?.estudianteId ?? null;

        // Si el diálogo no recibió el nombre, se toma de la lista de involucrados.
        if (!this.nombreEstudiante() && involucrado?.nombreCompleto) {
          this.nombreEstudiante.set(involucrado.nombreCompleto);
          this.actualizarParametrosAuto();
        }

        if (estudianteResuelto) {
          this.form.patchValue({ estudianteId: estudianteResuelto });
          this.cargarApoderados(estudianteResuelto);
        } else {
          this.apoderados.set([]);
          this.cargandoApoderados.set(false);
        }
      },
      error: () => {
        this.apoderados.set([]);
        this.cargandoApoderados.set(false);
      },
    });
  }

  private cargarApoderados(estudianteId: number): void {
    this.cargandoApoderados.set(true);
    this.apoderados.set([]);
    this.form.patchValue({ apoderadoId: null });
    this.apoderadoApi.listarPorEstudiante(estudianteId).subscribe({
      next: (data) => {
        const lista = data ?? [];
        this.apoderados.set(lista);
        // Pre-seleccionar el primer apoderado del estudiante seleccionado.
        this.form.patchValue({ apoderadoId: lista.length > 0 ? lista[0].id : null });
        this.cargandoApoderados.set(false);
      },
      error: () => {
        this.apoderados.set([]);
        this.cargandoApoderados.set(false);
      },
    });
  }

  /**
   * Reconstruye los campos del formulario según la plantilla elegida.
   *
   * Solo se crean controles para los parámetros editables; los que provienen
   * del expediente (estudiante y código de caso) se muestran en modo lectura y
   * se envían automáticamente al backend.
   */
  private ajustarCampos(): void {
    const tipo = this.form.get('tipoNotificacion')?.value || 'COMUNICADO_GENERAL';
    const definiciones = this.parametrosPorTipo[tipo] || this.parametrosPorTipo['COMUNICADO_GENERAL'];

    // Limpiar controles dinámicos previos.
    for (let i = 1; i <= 5; i++) {
      this.form.removeControl('param' + i);
    }

    const editables = definiciones.filter((parametro) => !parametro.origen);
    for (const parametro of editables) {
      this.form.addControl(
        'param' + parametro.clave,
        this.fb.nonNullable.control('', [Validators.required])
      );
    }

    // CITACION y ENTREVISTA requieren accionId (chk_notif_accion_requerida).
    const accionControl = this.form.get('accionId');
    if (this.requiereAccion) {
      accionControl?.setValidators([Validators.required]);
    } else {
      accionControl?.clearValidators();
      accionControl?.setValue(null);
    }
    accionControl?.updateValueAndValidity();

    this.parametros.set(editables);
    this.actualizarParametrosAuto(tipo);
  }

  /** Resuelve los valores que se completan solos para la plantilla actual. */
  private actualizarParametrosAuto(tipo?: string): void {
    const tipoActual = tipo || this.form.get('tipoNotificacion')?.value || 'COMUNICADO_GENERAL';
    const definiciones = this.parametrosPorTipo[tipoActual] || this.parametrosPorTipo['COMUNICADO_GENERAL'];

    this.parametrosAuto.set(
      definiciones
        .filter((parametro) => !!parametro.origen)
        .map((parametro) => ({
          ...parametro,
          valor: this.valorAutomatico(parametro.origen!),
        }))
    );
  }

  /** Valor que aporta el expediente para un parámetro automático. */
  private valorAutomatico(origen: 'estudiante' | 'codigoCaso'): string {
    return origen === 'estudiante'
      ? this.nombreEstudiante().trim()
      : (this.data?.codigoCaso ?? '').trim();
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

    if (!this.esManual && !this.data?.estudianteId) {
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
      tipoNotificacion: this.form.get('tipoNotificacion')!.value! as TipoNotificacion,
      codigoPlantilla: this.form.get('tipoNotificacion')!.value as string,
      accionId: this.form.get('accionId')!.value || undefined,
      variables: this.construirVariables(),
      asunto: this.form.get('asunto')!.value || undefined,
    };

    this.enviando.set(true);
    const incidenteId = this.data.incidenteId || '';
    this.notificacionApi.notificarApoderados(incidenteId, dto).subscribe({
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

  /**
   * Arma el mapa de variables (placeholders {{1}}, {{2}}, ...) que recibe la
   * plantilla seleccionada. Incluye siempre los valores automáticos del
   * expediente (estudiante y código de caso) y los campos editables.
   */
  private construirVariables(): Record<string, string> {
    const tipo = this.form.get('tipoNotificacion')?.value || 'COMUNICADO_GENERAL';
    const definiciones = this.parametrosPorTipo[tipo] || this.parametrosPorTipo['COMUNICADO_GENERAL'];
    const variables: Record<string, string> = {};

    for (const parametro of definiciones) {
      if (parametro.origen) {
        const valor = this.valorAutomatico(parametro.origen);
        if (valor) {
          variables[parametro.clave] = valor;
        }
        continue;
      }

      const valor = (this.form.get('param' + parametro.clave)?.value ?? '').toString().trim();
      if (valor) {
        variables[parametro.clave] = valor;
      }
    }

    return variables;
  }

  cancelar(): void {
    this.dialogRef.close({ exito: false });
  }
}