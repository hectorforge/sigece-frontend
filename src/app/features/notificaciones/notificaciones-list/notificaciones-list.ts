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
import { MatDialog } from '@angular/material/dialog';

import { Auth } from '../../../core/auth/auth';
import { AlertService } from '../../../core/services/alert.service';
import { NotificacionApi } from '../../../core/services/notificacion-api';
import { IncidenteApi } from '../../../core/services/incidente-api';
import { NotificacionResponseDto } from '../../../core/models/dtos/notificaciones';
import { IncidenteResumenResponseDto } from '../../../core/models/dtos/incidentes';
import {
  CANAL_NOTIFICACION_LABELS,
  CanalNotificacion,
  ESTADO_ENVIO_LABELS,
  EstadoEnvio,
  TIPO_NOTIFICACION_LABELS,
  TipoNotificacion,
} from '../../../core/models/enums';

const ROLES_LISTAR = ['ROLE_ADMINISTRADOR', 'ROLE_TUTOR', 'ROLE_PSICOLOGO'];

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

  readonly podeListar = this.auth.tieneRol(ROLES_LISTAR);

  readonly modo = signal<'incidente' | 'apoderado'>('incidente');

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

  readonly terminoIncidente = signal('');
  readonly incidentesEncontrados = signal<IncidenteResumenResponseDto[]>([]);
  readonly buscandoIncidentes = signal(false);
  readonly apoderadoId = signal('');
  readonly incidenteSeleccionado = signal<IncidenteResumenResponseDto | null>(null);
  readonly cargando = signal(false);
  readonly notificaciones = signal<NotificacionResponseDto[]>([]);

  readonly columnas = [
    'tipo', 'apoderado', 'destino', 'canal', 'origen',
    'fechaEnvio', 'estado', 'intentos', 'acciones',
  ];

  ngOnInit(): void {
    this.notificaciones.set([]);
  }

  cambiarModo(m: 'incidente' | 'apoderado'): void {
    this.modo.set(m);
    this.incidenteSeleccionado.set(null);
    this.apoderadoId.set('');
    this.incidentesEncontrados.set([]);
    this.notificaciones.set([]);
  }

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
    this.cargarPorIncidente(inc.id);
  }

  cargarNotificaciones(): void {
    if (this.modo() === 'incidente') {
      const id = this.incidenteSeleccionado()?.id;
      if (!id) {
        this.alert.aviso('Seleccione un incidente antes de cargar las notificaciones.', 'Atención');
        return;
      }
      this.cargarPorIncidente(id);
      return;
    }

    const id = Number(this.apoderadoId());
    if (!id) {
      this.alert.aviso('Ingrese un ID de apoderado válido.', 'Atención');
      return;
    }
    this.cargarPorApoderado(id);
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
        this.alert.errorApi(err, 'Error al cargar notificaciones', 'No se pudieron obtener las notificaciones del incidente.');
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
        this.alert.errorApi(err, 'Error al cargar notificaciones', 'No se pudieron obtener las notificaciones del apoderado.');
      },
    });
  }

  async abrirEnvio(): Promise<void> {
    this.alert.aviso('El envío de notificaciones está deshabilitado en esta vista. Use el módulo de incidentes para enviar mensajes a los apoderados.', 'Atención');
  }

  async reintentar(notificacion: NotificacionResponseDto): Promise<void> {
    this.alert.aviso('Las operaciones de reenvío y actualización de estado están deshabilitadas en esta vista solo lectura.', 'Atención');
  }

  async abrirActualizarEstado(notificacion: NotificacionResponseDto): Promise<void> {
    this.alert.aviso('Las operaciones de reenvío y actualización de estado están deshabilitadas en esta vista solo lectura.', 'Atención');
  }

  abrirEnvioAutomatico(): void {
    this.alert.aviso('Las operaciones de envío automático y de prueba están deshabilitadas en esta vista solo lectura.', 'Atención');
  }

  abrirPruebaWhatsApp(): void {
    this.alert.aviso('Las operaciones de envío automático y de prueba están deshabilitadas en esta vista solo lectura.', 'Atención');
  }
}