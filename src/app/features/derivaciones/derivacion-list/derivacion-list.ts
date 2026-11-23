import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';

import { GRAVEDADES } from '../../../core/models/enums';
import { AlertService } from '../../../core/services/alert.service';
import { SiseveApiService } from '../../../core/services/siseve-api';
import {
  SiseveDerivacionRequestDto,
  SiseveDerivacionResponseDto,
  SiseveEvaluacionResponseDto,
  SisevePendienteResponseDto,
} from '../../../core/models/dtos/siseve';
import { ModoDerivacion } from '../../../core/models/enums';
import { MatMenuModule } from '@angular/material/menu';
import { Auth } from '../../../core/auth/auth';
import { ReporteApi } from '../../../core/services/reporte-api';
import { mensajeDeError } from '../../../core/utils/api-error';
import { GravedadChip } from '../../../shared/gravedad-chip/gravedad-chip';

@Component({
  selector: 'app-derivacion-list',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    GravedadChip,
  ],
  templateUrl: './derivacion-list.html',
  styleUrl: './derivacion-list.css',
})
export class DerivacionList implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly alert = inject(AlertService);
  private readonly siseveApi = inject(SiseveApiService);
  private readonly auth = inject(Auth);
  private readonly reporteApi = inject(ReporteApi);
  readonly exportandoDerivaciones = signal(false);
  readonly esAdmin = this.auth.tieneRol(['ROLE_ADMINISTRADOR']);

  readonly gravedades = GRAVEDADES;

  readonly columnasPendientes = ['codigo', 'fecha', 'tipo', 'gravedad', 'plazo', 'alertas', 'acciones'];
  readonly columnasDerivadas = ['codigo', 'codigoSiseve', 'fechaReporte', 'derivadoPor', 'observaciones'];

  bandeja = signal<'PENDIENTES' | 'DERIVADOS'>('PENDIENTES');
  cargando = signal(false);
  guardando = signal(false);
  evaluandoId = signal<string | null>(null);

  filtro = signal({
    texto: '',
    gravedad: '',
    urgente: '',
    pagina: 0,
    tamano: 10,
  });

  listaPendientes = signal<SisevePendienteResponseDto[]>([]);
  listaDerivadas = signal<SiseveDerivacionResponseDto[]>([]);

  casoAEvaluar = signal<SiseveEvaluacionResponseDto | null>(null);
  casoADerivar = signal<SisevePendienteResponseDto | null>(null);

  readonly formDerivacion = this.fb.nonNullable.group({
    codigoSiseve: ['', [Validators.required, Validators.pattern(/^\S+.*$/)]],
    modoDerivacion: ['MANUAL' as ModoDerivacion, [Validators.required]],
    observacionesSiseve: [''],
  });

  ngOnInit(): void {
    this.cargarDatos();
  }


  cargarDatos(): void {
    this.cargando.set(true);

    if (this.bandeja() === 'PENDIENTES') {
      this.siseveApi.listarPendientes().subscribe({
        next: (data) => {
          this.listaPendientes.set(data ?? []);
          this.cargando.set(false);
        },
        error: (err) => {
          this.cargando.set(false);
          this.alert.error(mensajeDeError(err, 'No se pudieron obtener los casos pendientes.'), 'Error al cargar');
        },
      });
    } else {
      this.siseveApi.listarDerivados().subscribe({
        next: (data) => {
          this.listaDerivadas.set(data ?? []);
          this.cargando.set(false);
        },
        error: (err) => {
          this.cargando.set(false);
          this.alert.error(mensajeDeError(err, 'No se pudieron obtener los casos derivados.'), 'Error al cargar');
        },
      });
    }
  }


  pendientesFiltrados = computed<SisevePendienteResponseDto[]>(() => {
    const texto = this.filtro().texto.toLowerCase().trim();
    const grav = this.filtro().gravedad;
    const urg = this.filtro().urgente;

    return this.listaPendientes().filter((item) => {
      const matchTexto =
        !texto ||
        item.codigoCaso?.toLowerCase().includes(texto) ||
        item.tipoIncidenciaNombre?.toLowerCase().includes(texto);

      const matchGravedad = !grav || item.gravedad === grav;

      const matchUrgente =
        !urg ||
        (urg === 'urgente' && item.diasTranscurridos >= 1) ||
        (urg === 'en_plazo' && item.diasTranscurridos === 0);

      return matchTexto && matchGravedad && matchUrgente;
    });
  });

  derivadasFiltradas = computed<SiseveDerivacionResponseDto[]>(() => {
    const texto = this.filtro().texto.toLowerCase().trim();

    return this.listaDerivadas().filter((item) => {
      return (
        !texto ||
        item.codigoCaso?.toLowerCase().includes(texto) ||
        item.codigoSiseve?.toLowerCase().includes(texto) ||
        (item.derivadoPor ?? '').toLowerCase().includes(texto) ||
        (item.observacionesSiseve ?? '').toLowerCase().includes(texto)
      );
    });
  });

  totalElementos = computed(() => {
    return this.bandeja() === 'PENDIENTES'
      ? this.pendientesFiltrados().length
      : this.derivadasFiltradas().length;
  });

  pendientesPaginados = computed<SisevePendienteResponseDto[]>(() => {
    const inicio = this.filtro().pagina * this.filtro().tamano;
    return this.pendientesFiltrados().slice(inicio, inicio + this.filtro().tamano);
  });

  derivadasPaginadas = computed<SiseveDerivacionResponseDto[]>(() => {
    const inicio = this.filtro().pagina * this.filtro().tamano;
    return this.derivadasFiltradas().slice(inicio, inicio + this.filtro().tamano);
  });


  cambiarBandeja(nuevaBandeja: 'PENDIENTES' | 'DERIVADOS'): void {
    this.bandeja.set(nuevaBandeja);
    this.filtro.update((f) => ({ ...f, pagina: 0 }));
    this.cargarDatos();
  }

  cambiar(parcial: Partial<{ texto: string; gravedad: string; urgente: string }>): void {
    this.filtro.update((f) => ({ ...f, ...parcial, pagina: 0 }));
  }

  paginar(e: PageEvent): void {
    this.filtro.update((f) => ({ ...f, pagina: e.pageIndex, tamano: e.pageSize }));
  }


  abrirEvaluacion(caso: SisevePendienteResponseDto): void {
    this.evaluandoId.set(caso.incidenteId);

    this.siseveApi.evaluarCaso(caso.incidenteId).subscribe({
      next: (evaluacion) => {
        this.evaluandoId.set(null);
        this.casoAEvaluar.set(evaluacion);
      },
      error: (err) => {
        this.evaluandoId.set(null);
        this.alert.error(mensajeDeError(err, 'No se pudo obtener la evaluación técnica del caso.'), 'Error de consulta');
      },
    });
  }

  cerrarEvaluacion(): void {
    this.casoAEvaluar.set(null);
  }

  exportarDerivaciones(formato: 'PDF' | 'EXCEL' = 'PDF'): void {
    if (!this.esAdmin || this.exportandoDerivaciones()) return;

    this.exportandoDerivaciones.set(true);

    this.reporteApi.exportarDerivacionesSiseve(formato).subscribe({
      next: () => {
        this.exportandoDerivaciones.set(false);
        this.alert.exito(
          'Padrón exportado',
          `El reporte de derivaciones a SíSeVe (${formato}) se generó exitosamente.`
        );
      },
      error: (err) => {
        this.exportandoDerivaciones.set(false);
        this.alert.error(mensajeDeError(err, 'No se pudo generar el reporte de derivaciones.'), 'Error de exportación');
      },
    });
  }


  abrirDerivar(caso: SisevePendienteResponseDto): void {
    this.casoADerivar.set(caso);
    this.formDerivacion.reset({
      codigoSiseve: '',
      modoDerivacion: 'MANUAL',
      observacionesSiseve: '',
    });
  }

  cerrarDerivar(): void {
    this.casoADerivar.set(null);
  }

  async confirmarDerivacion(): Promise<void> {
    if (this.formDerivacion.invalid || this.guardando()) {
      this.formDerivacion.markAllAsTouched();
      return;
    }

    const caso = this.casoADerivar();
    if (!caso) return;

    const val = this.formDerivacion.getRawValue();

    const confirmar = await this.alert.confirmar(
      '¿Registrar derivación a SíSeVe?',
      `El caso ${caso.codigoCaso} quedará registrado con el código SíSeVe: ${val.codigoSiseve}`,
      'Sí, registrar derivación'
    );

    if (!confirmar) return;

    this.guardando.set(true);

    const payload: SiseveDerivacionRequestDto = {
      codigoSiseve: val.codigoSiseve.trim(),
      modoDerivacion: val.modoDerivacion,
      observacionesSiseve: val.observacionesSiseve?.trim() || undefined,
    };

    this.siseveApi.derivarCaso(caso.incidenteId, payload).subscribe({
      next: (res) => {
        this.guardando.set(false);
        this.cerrarDerivar();
        this.alert.exito('Caso derivado exitosamente', `Código SíSeVe asignado: ${res.codigoSiseve}`);
        this.cargarDatos();
      },
      error: (err) => {
        this.guardando.set(false);
        this.alert.error(mensajeDeError(err, 'Ocurrió un error al procesar la derivación.'), 'Error al registrar derivación');
      },
    });
  }
}