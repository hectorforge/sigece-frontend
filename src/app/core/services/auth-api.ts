// ============================================================================
// SIGECE - Servicio API de Autenticación
// Coincide con pe.gob.minedu.sigece.web.contracts.IAuthContractApi
// Base: /api/v1/auth
// ============================================================================

import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuthResponseDto,
  CambioPasswordRequestDto,
  LoginRequestDto,
  RefreshTokenRequestDto,
} from '../models/dtos/auth';
import { UsuarioMantenimientoResponseDto } from '../models/dtos/usuarios';
import { ApiResponse } from '../models/dtos/common';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/auth`;

  /** Autenticación con credenciales (usuario / contraseña) */
  login(dto: LoginRequestDto): Observable<ApiResponse<AuthResponseDto>> {
    return this.http.post<ApiResponse<AuthResponseDto>>(`${this.base}/login`, dto);
  }

  /** Renovación del token de acceso usando el refresh token */
  refresh(dto: RefreshTokenRequestDto): Observable<ApiResponse<AuthResponseDto>> {
    return this.http.post<ApiResponse<AuthResponseDto>>(`${this.base}/refresh`, dto);
  }

  /** Cierre de sesión e invalidación del token */
  logout(dto: RefreshTokenRequestDto): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.base}/logout`, dto);
  }

  /** Obtiene la sesión y datos del usuario actualmente autenticado */
  me(): Observable<ApiResponse<UsuarioMantenimientoResponseDto>> {
    return this.http.get<ApiResponse<UsuarioMantenimientoResponseDto>>(`${this.base}/me`);
  }

  /** Cambio de contraseña del usuario autenticado */
  cambiarPassword(dto: CambioPasswordRequestDto): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.base}/cambiar-password`, dto);
  }
}
