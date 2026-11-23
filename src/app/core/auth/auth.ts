/**
 * Servicio de sesión: gestiona autenticación, tokens JWT y perfil del usuario.
 */
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, finalize, map, shareReplay, tap, throwError } from 'rxjs';
import { AuthApi } from '../services/auth-api';
import {
  AuthResponseDto,
  CambioPasswordRequestDto,
  LoginRequestDto,
} from '../models/dtos/auth';
import { UsuarioMantenimientoResponseDto } from '../models/dtos/usuarios';
import { RolNombre } from '../models/enums';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly authApi = inject(AuthApi);
  private readonly router = inject(Router);
  private readonly _usuario = signal<UsuarioMantenimientoResponseDto | null>(this.obtenerUsuarioInicial());
  private refreshEnCurso: Observable<AuthResponseDto> | null = null;

  readonly usuario = this._usuario.asReadonly();
  readonly autenticado = computed(() => !!this._usuario());

  /** Rol activo del usuario autenticado. */
  readonly rol = computed<RolNombre | null>(() => this._usuario()?.rol?.nombre ?? null);

  get token(): string | null {
    return localStorage.getItem('accessToken');
  }

  get refreshTokenValue(): string | null {
    return localStorage.getItem('refreshToken');
  }

  login(dto: LoginRequestDto): Observable<AuthResponseDto> {
    return this.authApi.login(dto).pipe(
      map((res) => res.data!),
      tap((resp: AuthResponseDto) => this.guardarSesion(resp))
    );
  }

  logout(): void {
    const refreshToken = this.refreshTokenValue;
    if (refreshToken) {
      this.authApi.logout({ refreshToken }).pipe(finalize(() => this.limpiarSesion())).subscribe();
    } else {
      this.limpiarSesion();
    }
  }

  refresh(): Observable<AuthResponseDto> {
    const refreshToken = this.refreshTokenValue;
    if (!refreshToken) {
      this.limpiarSesion();
      return throwError(() => new Error('No hay refresh token disponible'));
    }
    return this.authApi.refresh({ refreshToken }).pipe(
      map((res) => res.data!),
      tap((resp: AuthResponseDto) => this.guardarSesion(resp))
    );
  }

  /**
   * Refresh compartido: evita múltiples renovaciones simultáneas cuando
   * varias peticiones reciben 401 al expirar el access token.
   */
  refreshCompartido(): Observable<AuthResponseDto> {
    if (!this.refreshEnCurso) {
      this.refreshEnCurso = this.refresh().pipe(
        finalize(() => (this.refreshEnCurso = null)),
        shareReplay(1),
      );
    }
    return this.refreshEnCurso;
  }

  cargarPerfil(): Observable<UsuarioMantenimientoResponseDto> {
    return this.authApi.me().pipe(
      map((res) => res.data!),
      tap((usuario) => {
        localStorage.setItem('usuario', JSON.stringify(usuario));
        this._usuario.set(usuario);
      })
    );
  }

  cambiarPassword(dto: CambioPasswordRequestDto): Observable<void> {
    return this.authApi.cambiarPassword(dto).pipe(map(() => void 0));
  }

  /** Verifica si el usuario tiene alguno de los roles especificados. */
  tieneRol(roles?: string[]): boolean {
    const rol = this.rol();
    if (!rol) return false;
    if (!roles || roles.length === 0) return true;
    return roles.includes(rol);
  }

  private guardarSesion(resp: AuthResponseDto): void {
    localStorage.setItem('accessToken', resp.accessToken);
    localStorage.setItem('refreshToken', resp.refreshToken);
    localStorage.setItem('usuario', JSON.stringify(resp.usuario));
    this._usuario.set(resp.usuario);
  }

  private limpiarSesion(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('usuario');
    this._usuario.set(null);
    this.router.navigate(['/login']);
  }

  private obtenerUsuarioInicial(): UsuarioMantenimientoResponseDto | null {
    try {
      const raw = localStorage.getItem('usuario');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
