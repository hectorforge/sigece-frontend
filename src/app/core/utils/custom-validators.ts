/**
 * SIGECE - Validadores custom de formulario reutilizables.
 * Reflejan las reglas de negocio del Backend (fechas, patrones, selección,
 * coincidencia de contraseñas, campos que no sean solo espacios, etc.).
 */
import {
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
  FormControl,
  FormGroup,
} from '@angular/forms';

/** El valor no puede estar en el futuro. */
export const fechaNoFutura: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const fecha = new Date(control.value);
  const hoy = new Date();
  hoy.setHours(23, 59, 59, 999);
  return fecha > hoy ? { fechaFutura: true } : null;
};

/** La fecha debe ser pasada (anterior a hoy). */
export const fechaPasadaValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  const fecha = new Date(control.value);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return fecha >= hoy ? { fechaPasada: true } : null;
};

/** El valor no puede ser solo espacios en blanco. */
export const noSoloEspacios: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) return null;
  return /\S/.test(control.value) ? null : { pattern: true };
};

/** Coincidencia entre dos campos (p. ej. password y confirmación). */
export const passwordsCoinciden = (campo1: string, campo2: string): ValidatorFn => {
  return (grupo: AbstractControl): ValidationErrors | null => {
    const g = grupo as FormGroup;
    const c1 = g.get(campo1);
    const c2 = g.get(campo2);
    if (!c1 || !c2) return null;
    if (c1.value === c2.value) {
      if (c2.errors) {
        const { passwordMismatch, ...rest } = c2.errors;
        c2.setErrors(Object.keys(rest).length ? rest : null);
      }
      return null;
    }
    c2.setErrors({ ...c2.errors, passwordMismatch: true });
    return { passwordMismatch: true };
  };
};

/** Selección válida en un autocomplete/combo (el valor no es null/''/''). */
export const seleccionValida: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const val = control.value;
  if (val === null || val === undefined || val === '') return { seleccion: true };
  // Si es un objeto seleccionado, validar que tenga id
  if (typeof val === 'object' && val !== null && !('id' in val)) return { seleccion: true };
  return null;
};

/** Extrae el primer mensaje de error legible de un control. */
export function primerError(control: AbstractControl | null): string | null {
  if (!control || !control.errors) return null;
  const errores = control.errors;
  if (errores['required']) return 'Este campo es obligatorio.';
  if (errores['minlength']) return `Mínimo ${errores['minlength'].requiredLength} caracteres.`;
  if (errores['maxlength']) return `Máximo ${errores['maxlength'].requiredLength} caracteres.`;
  if (errores['pattern']) return 'Formato inválido.';
  if (errores['email']) return 'Correo electrónico no válido.';
  if (errores['min']) return `Valor mínimo permitido: ${errores['min'].min}.`;
  if (errores['max']) return `Valor máximo permitido: ${errores['max'].max}.`;
  if (errores['fechaFutura']) return 'La fecha no puede estar en el futuro.';
  if (errores['fechaPasada']) return 'La fecha debe ser anterior a la fecha actual.';
  if (errores['seleccion']) return 'Debe seleccionar una opción válida.';
  if (errores['passwordMismatch']) return 'Las contraseñas no coinciden.';
  return null;
}
