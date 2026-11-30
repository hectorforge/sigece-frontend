import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Auth } from '../../../core/auth/auth';
import { AlertService } from '../../../core/services/alert.service';
import { ApoderadoApi } from '../../../core/services/apoderado-api';
import { NotificacionApi } from '../../../core/services/notificacion-api';
import { IncidenteApi } from '../../../core/services/incidente-api';
import { ApoderadoResponseDto } from '../../../core/models/dtos/apoderados';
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
const MIN_TERMINO = 3;
const LIMITE_RESULTADOS = 5;
const TAMANOS_PAGINA = [5, 10, 25, 50];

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
    MatPaginatorModule,
    MatTableModule,
    MatTooltipModule,
  ],
  templateUrl: './notificaciones-list.html',
  styleUrl: './notificaciones-list.css',
})
export class NotificacionesList {
  private readonly alert = inject(AlertService);
  private readonly apoderadoApi = inject(ApoderadoApi);
  private readonly notificacionApi = inject(NotificacionApi);
  private readonly incidenteApi = inject(IncidenteApi);
  private readonly auth = inject(Auth);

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

  // Búsqueda de incidente
  readonly terminoIncidente = signal('');
  readonly incidentesEncontrados = signal<IncidenteResumenResponseDto[]>([]);
  readonly incidenteSeleccionado = signal<IncidenteResumenResponseDto | null>(null);
  readonly buscandoIncidentes = signal(false);

  // Búsqueda de apoderado
  readonly terminoApoderado = signal('');
  readonly apoderadosEncontrados = signal<ApoderadoResponseDto[]>([]);
  readonly apoderadoSeleccionado = signal<ApoderadoResponseDto | null>(null);
  readonly buscandoApoderados = signal(false);

  readonly buscando = computed(() =>
    this.modo() === 'incidente' ? this.buscandoIncidentes() : this.buscandoApoderados()
  );

  readonly cargando = signal(false);
  readonly notificaciones = signal<NotificacionResponseDto[]>([]);

  readonly pageSize = signal(5);
  readonly pageIndex = signal(0);
  readonly pageSizeOptions = TAMANOS_PAGINA;
  readonly notificacionesPaginadas = computed(() => {
    const inicio = this.pageIndex() * this.pageSize();
    return this.notificaciones().slice(inicio, inicio + this.pageSize());
  });

  readonly columnas = [
    'tipo', 'apoderado', 'destino', 'canal', 'origen',
    'fechaEnvio', 'estado', 'intentos', 'acciones',
  ];

  cambiarModo(m: 'incidente' | 'apoderado'): void {
    this.modo.set(m);
    this.incidenteSeleccionado.set(null);
    this.incidentesEncontrados.set([]);
    this.apoderadoSeleccionado.set(null);
    this.apoderadosEncontrados.set([]);
    this.notificaciones.set([]);
    this.pageIndex.set(0);
  }

  buscar(): void {
    if (this.modo() === 'incidente') {
      this.buscarIncidentes();
    } else {
      this.buscarApoderados();
    }
  }

  private buscarIncidentes(): void {
    const termino = this.terminoIncidente().trim();
    if (!termino) {
      this.alert.aviso('Ingrese un código o término de incidente para buscar.', 'Atención');
      return;
    }
    this.buscandoIncidentes.set(true);
    this.incidentesEncontrados.set([]);
    this.incidenteApi.buscar({ termino, page: 0, size: LIMITE_RESULTADOS }).subscribe({
      next: (data) => {
        this.incidentesEncontrados.set(data?.content ?? []);
        this.buscandoIncidentes.set(false);
      },
      error: (err) => {
        this.buscandoIncidentes.set(false);
        this.alert.errorApi(err, 'Error al buscar incidentes', 'No se pudo encontrar el incidente indicado.');
      },
    });
  }

  private buscarApoderados(): void {
    const termino = this.terminoApoderado().trim();
    if (termino.length < MIN_TERMINO) {
      this.alert.aviso(`Ingrese al menos ${MIN_TERMINO} letras para buscar.`, 'Atención');
      return;
    }
    this.buscandoApoderados.set(true);
    this.apoderadosEncontrados.set([]);
    this.apoderadoApi
      .buscar({ termino, tipoDocumento: '', page: 0, size: LIMITE_RESULTADOS })
      .subscribe({
        next: (r) => {
          this.apoderadosEncontrados.set(r.content);
          this.buscandoApoderados.set(false);
        },
        error: (err) => {
          this.buscandoApoderados.set(false);
          this.alert.errorApi(err, 'Error al buscar apoderados', 'No se pudieron obtener los apoderados.');
        },
      });
  }

  seleccionarIncidente(inc: IncidenteResumenResponseDto): void {
    if (!this.podeListar) return;
    this.incidenteSeleccionado.set(inc);
    this.incidentesEncontrados.set([]);
    this.cargarPorIncidente(inc.id);
  }

  seleccionarApoderado(a: ApoderadoResponseDto): void {
    if (!this.podeListar) return;
    this.apoderadoSeleccionado.set(a);
    this.apoderadosEncontrados.set([]);
    this.cargarPorApoderado(a.id);
  }

  quitarIncidente(): void {
    this.incidenteSeleccionado.set(null);
    this.notificaciones.set([]);
  }

  quitarApoderado(): void {
    this.apoderadoSeleccionado.set(null);
    this.notificaciones.set([]);
  }

  paginar(e: PageEvent): void {
    this.pageSize.set(e.pageSize);
    this.pageIndex.set(e.pageIndex);
  }

  private cargarPorIncidente(incidenteId: string): void {
    this.pageIndex.set(0);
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
    this.pageIndex.set(0);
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
}