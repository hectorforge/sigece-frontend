import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterModule } from '@angular/router';
import { AlertService } from '../../core/services/alert.service';
import { CambioPasswordRequestDto } from '../../core/models/dtos/auth';
import { RolResponseDto, UsuarioMantenimientoResponseDto } from '../../core/models/dtos/usuarios';
import { Auth } from '../../core/auth/auth';
import { mensajeDeError } from '../../core/utils/api-error';
import { VALIDATION_MESSAGES } from '../../core/utils/validation-messages';

/** Valida que la nueva contraseña y su confirmación coincidan. */
export const passwordMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const password = control.get('nuevoPassword');
  const confirm = control.get('confirmacionPassword');
  return password && confirm && password.value !== confirm.value ? { passwordMismatch: true } : null;
};

/** Perfil del usuario autenticado: datos de cuenta y cambio de contraseña. */
@Component({
  selector: 'app-perfil',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
  ],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil implements OnInit {
  private readonly auth = inject(Auth);
  private readonly alert = inject(AlertService);
  private readonly fb = inject(FormBuilder);

  readonly usuario = signal<UsuarioMantenimientoResponseDto | null>(this.auth.usuario());
  readonly estado = signal<'cargando' | 'exito' | 'error'>(this.auth.usuario() ? 'exito' : 'cargando');
  readonly guardandoPassword = signal(false);

  readonly ocultarActual = signal(true);
  readonly ocultarNuevo = signal(true);
  readonly ocultarConfirmar = signal(true);

  /* Mensajes exactos del Backend, usados en los mat-error del template. */
  readonly msg = VALIDATION_MESSAGES.cambioPassword;

  readonly formPassword = this.fb.nonNullable.group(
    {
      passwordActual: ['', [Validators.required]],
      nuevoPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(50)]],
      confirmacionPassword: ['', [Validators.required]],
    },
    { validators: passwordMatchValidator },
  );

  ngOnInit(): void {
    this.auth.cargarPerfil().subscribe({
      next: (datos) => {
        this.usuario.set(datos);
        this.estado.set('exito');
      },
      error: () => {
        if (!this.usuario()) this.estado.set('error');
      },
    });
  }

  obtenerNombreRol(rol: RolResponseDto | null | undefined): string {
    return rol?.nombre ? rol.nombre.replace('ROLE_', '') : 'USUARIO';
  }

  cambiarPassword(): void {
    if (this.formPassword.invalid || this.guardandoPassword()) {
      this.formPassword.markAllAsTouched();
      return;
    }

    this.guardandoPassword.set(true);
    const dto: CambioPasswordRequestDto = this.formPassword.getRawValue();

    this.auth.cambiarPassword(dto).subscribe({
      next: async () => {
        this.guardandoPassword.set(false);
        this.formPassword.reset();
        await this.alert.exitoConConfirmacion(
          '¡Contraseña actualizada con éxito!',
          'Por motivos de seguridad, tu sesión ha finalizado. Por favor, inicia sesión con tu nueva contraseña.',
          'Iniciar sesión',
        );
        this.auth.logout();
      },
      error: (err) => {
        this.guardandoPassword.set(false);
        this.alert.error(
          mensajeDeError(err, 'No se pudo actualizar la contraseña. Verifica tu clave actual.'),
          'Error al cambiar contraseña',
        );
      },
    });
  }
}
