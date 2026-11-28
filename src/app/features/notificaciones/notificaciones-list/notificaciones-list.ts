import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { filter } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';

import { Auth } from '../../../core/auth/auth';
import { AlertService } from '../../../core/services/alert.service';
import { NotificacionApi } from '../../../core/services/notificacion-api';
import { IncidenteApi } from '../../../core/services/incidente-api';
import {
  NotificacionResponseDto,
  NotificacionIncidenteRequestDto,
  EstadoEnvioRequestDto,
} from '../../../core/models/dtos/notificaciones';
import { IncidenteResumenResponseDto } from '../../../core/models/dtos/incidentes';
import {
  CANAL_NOTIFICACION_LABELS,
  CanalNotificacion,
  ESTADO_ENVIO_LABELS,
  EstadoEnvio,
  TIPO_NOTIFICACION_LABELS,
  TipoNotificacion,
} from '../../../core/models/enums';
import { EnviarNotificacionDialog } from '../enviar-notificacion-dialog/enviar-notificacion-dialog';
import { ActualizarEstadoNotificacionDialog } from '../actualizar-estado-notificacion-dialog/actualizar-estado-notificacion-dialog';

// Roles frente a los @PreAuthorize del backend (INotificacionContractApi).
const ROLES_ADMIN = ['ROLE_ADMINISTRADOR'];
const ROLES_LISTAR = ['ROLE_ADMINISTRADOR', 'ROLE_TUTOR', 'ROLE_PSICOLOGO'];
const ROLES_ENVIAR = ['ROLE_ADMINISTRADOR', 'ROLE_TUTOR', 'ROLE_PSICOLOGO'];
const ROLES_ESTADO = ['ROLE_ADMINISTRADOR', 'ROLE_PSICOLOGO'];
const ROLES_REINTENTAR = ['ROLE_ADMINISTRADOR', 'ROLE_TUTOR', 'ROLE_PSICOLOGO'];

@Component({
  selector: 'app-notificaciones-list',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatTableModule,
    MatMenuModule,
    MatTooltipModule,
    EnviarNotificacionDialog,
    ActualizarEstadoNotificacionDialog,
  ],
  templateUrl: './notificaciones-list.html',
  styleUrl: './notificaciones-list.css',
})
export class NotificacionesList implements OnInit {
  private readonly alert = inject(AlertService);
  private readonly notificacionApi = inject(NotificacionApi);
  private readonly incidenteApi = inject(IncidenteApi);
  private readonly auth = inject(Auth);
  private readonly dialog = inject(MatDialog);

  /*───────────────────────── Roles / visibilidad ─────────────────────────*/
  readonly esAdmin = this.auth.tieneRol(ROLES_ADMIN);
  readonly esTutor = this.auth.tieneRol(['ROLE_TUTOR']);
  readonly esPsicologo = this.auth.tieneRol(['ROLE_PSICOLOGO']);

  /** Puede ver el historial de notificaciones (TUTOR, PSICOLOGO, ADMINISTRADOR). */
  readonly puedeListar = this.auth.tieneRol(ROLES_LISTAR);
  /** Puede enviar una notificación manual (TUTOR, PSICOLOGO, ADMINISTRADOR). */
  readonly puedeEnviar = this.auth.tieneRol(ROLES_ENVIAR);
  /** Puede actualizar el estado de entrega (PSICOLOGO, ADMINISTRADOR). */
  readonly puedeActualizarEstado = this.auth.tieneRol(ROLES_ESTADO);
  /** Puede reintentar el envío (TUTOR, PSICOLOGO, ADMINISTRADOR). */
  readonly puedeReintentar = this.auth.tieneRol(ROLES_REINTENTAR);
  /** Solo ADMINISTRADOR: envío automático y mensaje de prueba. */
  readonly puedeAutomatico = this.esAdmin;
  readonly puedePrueba = this.esAdmin;

  /*───────────────────────── Catálogos ─────────────────────────*/
  readonly canalLabel = (c: CanalNotificacion) => CANAL_NOTIFICACION_LABELS[c];
  readonly tipoLabel = (t: TipoNotificacion) => TIPO_NOTIFICACION_LABELS[t];
  readonly estadoEnvioLabel = (e: EstadoEnvio) => ESTADO_ENVIO_LABELS[e];
  readonly estadoEnvioColor = (e: EstadoEnvio) => {
    switch (e) {
      case 'ENTREGADO':
      case 'LEIDO':
        return '#15803d';
      case 'ENVIADO':
        return '#1565c0';
      case 'PENDIENTE':
        return '#b45309';
      case 'FALLIDO':
        return '#b91c1c';
      default:
        return '#64748b';
    }
  };

  /*───────────────────────── Vista ─────────────────────────*/
  readonly modo = signal<'incidente' | 'apoderado'>('incidente');

  /* Búsqueda por incidente */
  readonly terminoIncidente = signal('');
  readonly incidentesEncontrados = signal<IncidenteResumenResponseDto[]>([]);
  readonly buscandoIncidentes = signal(false);
  readonly incidenteSeleccionado = signal<IncidenteResumenResponseDto | null>(null);

  /* Búsqueda por apoderado */
  readonly apoderadoId = signal('');

  /* Listado de notificaciones */
  readonly cargando = signal(false);
  readonly notificaciones = signal<NotificacionResponseDto[]>([]);

  readonly columnas = [
    'tipo',
    'apoderado',
    'destino',
    'canal',
    'origen',
    'fechaEnvio',
    'estado',
    'intentos',
    'acciones',
  ];

  ngOnInit(): void {
    this.notificaciones.set([]);
  }

  /*───────────────────────── Modo de vista ─────────────────────────*/
  cambiarModo(m: 'incidente' | 'apoderado'): void {
    this.modo.set(m);
    this.limpiarResultado();
  }

  private limpiarResultado(): void {
    this.incidenteSeleccionado.set(null);
    this.apoderadoId.set('');
    this.incidentesEncontrados.set([]);
    this.notificaciones.set([]);
    this.terminoIncidente.set('');
  }

  /*───────────────────────── Cargar notificaciones ─────────────────────────*/
  async buscarIncidentes(): Promise<void> {
    const termino = this.terminoIncidente().trim();
    if (!termino) {
      this.alert.aviso('Ingrese un código o término de incidente para buscar.', 'Atención');
      return;
    }
    this.buscandoIncidentes.set(true);
    this.incidentesEncontrados.set([]);
    try {
      const data = await this.incidenteApi
        .buscar({ termino, page: 0, size: 10 })
        .toPromise();
      this.incidentesEncontrados.set(data?.content ?? []);
    } catch (err) {
      this.alert.errorApi(err, 'Error al buscar incidentes', 'No se pudo encontrar el incidente indicado.');
    } finally {
      this.buscandoIncidentes.set(false);
    }
  }

  seleccionarIncidente(inc: IncidenteResumenResponseDto): void {
    this.incidenteSeleccionado.set(inc);
    this.cargarNotificaciones();
  }

  cargarNotificaciones(): void {
    if (this.modo() === 'incidente') {
      const id = this.incidenteSeleccionado()?.id;
      if (!id) {
        this.alert.aviso('Seleccione un incidente antes de cargar las notificaciones.', 'Atención');
        return;
      }
      this.cargarPorIncidente(id);
    } else {
      const id = Number(this.apoderadoId());
      if (!id) {
        this.alert.aviso('Ingrese un ID de apoderado válido.', 'Atención');
        return;
      }
      this.cargarPorApoderado(id);
    }
  }

  private cargarPorIncidente(incidenteId: string): void {
    this.cargando.set(true);
    this.notificacionApi.listarPorIncidente(incidenteId).subscribe({
      next: (data) => {
        this.notificaciones.set(data ?? []);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.alert.errorApi(
          err,
          'Error al cargar notificaciones',
          'No se pudieron obtener las notificaciones del incidente.',
        );
      },
    });
  }

  private cargarPorApoderado(apoderadoId: number): void {
    this.cargando.set(true);
    this.notificacionApi.listarPorApoderado(apoderadoId).subscribe({
      next: (data) => {
        this.notificaciones.set(data ?? []);
        this.cargando.set(false);
      },
      error: (err) => {
        this.cargando.set(false);
        this.alert.errorApi(
          err,
          'Error al cargar notificaciones',
          'No se pudieron obtener las notificaciones del apoderado.',
        );
      },
    });
  }

  /*───────────────────────── Enviar notificación ─────────────────────────*/
  async abrirEnvio(): Promise<void> {
    if (!this.incidenteSeleccionado()) {
      this.alert.aviso(
        'Seleccione un incidente antes de enviar una notificación.',
        'Atención',
      );
      return;
    }

    const ref = this.dialog.open(EnviarNotificacionDialog, {
      width: '560px',
      data: {
        incidenteId: this.incidenteSeleccionado()!.id,
        codigoCaso: this.incidenteSeleccionado()!.codigoCaso,
      },
    });

    ref.afterClosed()
      .pipe(filter(Boolean))
      .subscribe({
        next: () => {
          this.alert.exito('Notificación enviada', 'El mensaje fue aceptado para su envío.');
          this.cargarNotificaciones();
        },
        error: (err) =>
          this.alert.errorApi(err, 'Error al enviar notificación', 'No se pudo enviar la notificación.'),
      });
  }

  /*───────────────────────── Reintentar envío ─────────────────────────*/
  async reintentar(notificacion: NotificacionResponseDto): Promise<void> {
    const confirmado = await this.alert.confirmar(
      `¿Reintentar envío a ${notificacion.apoderadoNombre ?? 'apoderado'}?`,
      'Se volverá a intentar entregar la notificación por el canal configurado.',
      'Sí, reintentar'
    );
    if (!confirmado) return;

    this.notificacionApi.reintentarEnvio(notificacion.id).subscribe({
      next: () => {
        this.alert.exito('Reintento programado', 'La notificación se reenviará en breve.');
        this.cargarNotificaciones();
      },
      error: (err) =>
        this.alert.errorApi(err, 'Error al reintentar', 'No se pudo programar el reintento de envío.'),
    });
  }

  /*───────────────────────── Actualizar estado de entrega ─────────────────────────*/
  async abrirActualizarEstado(notificacion: NotificacionResponseDto): Promise<void> {
    const ref = this.dialog.open(ActualizarEstadoNotificacionDialog, {
      width: '480px',
      data: { notificacion },
    });

    ref.afterClosed()
      .pipe(filter(Boolean))
      .subscribe({
        next: (dto: EstadoEnvioRequestDto) => {
          this.notificacionApi
            .actualizarEstadoEnvio(notificacion.id, dto)
            .subscribe({
              next: () => {
                this.alert.exito('Estado actualizado', 'El estado de entrega de la notificación se modificó.');
                this.cargarNotificaciones();
              },
              error: (err) =>
                this.alert.errorApi(
                  err,
                  'Error al actualizar estado',
                  'No se pudo cambiar el estado de la notificación.',
                ),
            });
        },
      });
  }

  /*───────────────────────── Envío automático / prueba (Admin) ─────────────────────────*/
  abrirEnvioAutomatico(): void {
    this.alert.aviso(
      'El envío automático se dispara desde el expediente del incidente (acción "Notificar apoderados automáticamente").',
      'Envío automático',
    );
  }

  abrirPruebaWhatsApp(): void {
    this.dialog.open(EnviarNotificacionDialog, {
      width: '560px',
      data: { modoPrueba: true },
    });
  }
}
