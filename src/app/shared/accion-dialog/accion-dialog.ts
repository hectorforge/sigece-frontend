
import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

const MAX_ARCHIVO_BYTES = 15 * 1024 * 1024;

export interface CampoAccion {
  nombre: string;
  etiqueta: string;
  tipo: 'texto' | 'area' | 'select' | 'fecha' | 'archivo';
  requerido?: boolean;
  minimo?: number;
  valor?: string;
  opciones?: { valor: string; texto: string }[];
  accept?: string;
}

export interface AccionData {
  titulo: string;
  mensaje?: string;
  confirmar?: string;
  campos: CampoAccion[];
}

@Component({
  selector: 'app-accion-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './accion-dialog.html',
  styleUrl: './accion-dialog.css',
})
export class AccionDialog {
  data = inject<AccionData>(MAT_DIALOG_DATA);
  private ref = inject(MatDialogRef<AccionDialog>);

  /** Nombre del archivo seleccionado por campo (solo para tipo "archivo"). */
  archivoNombre: Record<string, string> = {};

  /** Error de validación del archivo seleccionado, por campo. */
  archivoError: Record<string, string> = {};

  form = new FormGroup(
    Object.fromEntries(
      this.data.campos.map((c) => {
        const validadores = [];

        if (c.requerido) {
          validadores.push(Validators.required);
        }

        if (c.minimo) {
          validadores.push(Validators.minLength(c.minimo));
        }

        return [
          c.nombre,
          new FormControl(c.valor ?? '', validadores),
        ];
      }),
    ),
  );

  constructor() {
    const tipoAccion = this.form.get('tipoAccion');
    const fechaProgramada = this.form.get('fechaProgramada');

    // Estos campos solo existen en el formulario de seguimiento.
    if (!tipoAccion || !fechaProgramada) {
      return;
    }

    const tiposQueRequierenFecha = [
      'ENTREVISTA_ESTUDIANTE',
      'ENTREVISTA_PADRES',
      'CITACION_APODERADO',
    ];

    const actualizarValidacion = (tipo: string | null) => {
      const requiereFecha = tiposQueRequierenFecha.includes(tipo ?? '');

      if (requiereFecha) {
        fechaProgramada.setValidators([Validators.required]);
      } else {
        fechaProgramada.clearValidators();
      }

      fechaProgramada.updateValueAndValidity();
    };

    actualizarValidacion(tipoAccion.value);

    tipoAccion.valueChanges.subscribe((tipo) => {
      actualizarValidacion(tipo);
    });
  }

  onArchivo(event: Event, nombre: string): void {
    const input = event.target as HTMLInputElement;
    const archivo = input.files && input.files.length > 0 ? input.files[0] : null;
    const control = this.form.get(nombre);

    if (archivo && archivo.size > MAX_ARCHIVO_BYTES) {
      input.value = '';
      control?.setValue('');
      control?.markAsTouched();
      control?.updateValueAndValidity();
      this.archivoNombre[nombre] = '';
      this.archivoError[nombre] = 'El archivo supera el tamaño máximo de 15 MB.';
      return;
    }

    this.archivoError[nombre] = '';
    control?.setValue(archivo as unknown as string);
    control?.markAsTouched();
    control?.updateValueAndValidity();

    this.archivoNombre[nombre] = archivo ? archivo.name : '';
  }

  aceptar(): void {
    if (this.form.valid) {
      this.ref.close(this.form.getRawValue());
    }
  }
}
