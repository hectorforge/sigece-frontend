/**
 * Servicio API de Usuarios y Roles.
 * Contrato: pe.gob.minedu.sigece.web.contracts.IUsuarioContractApi (/api/v1/usuarios).
 */
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  RolResponseDto,
  UsuarioFiltroRequestDto,
  UsuarioMantenimientoResponseDto,
  UsuarioRegistroRequestDto,
  UsuarioRequestDto,
  UsuarioResumenResponseDto,
} from '../models/dtos/usuarios';
import { CambioPasswordRequestDto } from '../models/dtos/auth';
import { ApiResponse, PagedResult } from '../models/dtos/common';
import { RolNombre } from '../models/enums';

@Injectable({ providedIn: 'root' })
export class UsuarioApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/usuarios`;

  /** POST /api/v1/usuarios - Registrar nuevo usuario. */
  registrarUsuario(dto: UsuarioRegistroRequestDto): Observable<UsuarioMantenimientoResponseDto> {
    return this.http
      .post<ApiResponse<UsuarioMantenimientoResponseDto>>(this.base, dto)
      .pipe(map((r) => r.data!));
  }

  /** PUT /api/v1/usuarios/{id} - Actualizar perfil de usuario. */
  actualizarPerfil(usuarioId: number, dto: UsuarioRequestDto): Observable<UsuarioMantenimientoResponseDto> {
    return this.http
      .put<ApiResponse<UsuarioMantenimientoResponseDto>>(`${this.base}/${usuarioId}`, dto)
      .pipe(map((r) => r.data!));
  }

  /** PATCH /api/v1/usuarios/cambiar-password - Cambiar la propia contraseña. */
  cambiarPassword(dto: CambioPasswordRequestDto): Observable<void> {
    return this.http
      .patch<ApiResponse<void>>(`${this.base}/cambiar-password`, dto)
      .pipe(map(() => void 0));
  }

  /** PATCH /api/v1/usuarios/{id}/restablecer-password - Restablecer contraseña (Admin). */
  restablecerPassword(usuarioId: number): Observable<void> {
    return this.http
      .patch<ApiResponse<void>>(`${this.base}/${usuarioId}/restablecer-password`, {})
      .pipe(map(() => void 0));
  }

  /** PATCH /api/v1/usuarios/{id}/desactivar - Desactivar usuario. */
  desactivarUsuario(usuarioId: number): Observable<void> {
    return this.http
      .patch<ApiResponse<void>>(`${this.base}/${usuarioId}/desactivar`, {})
      .pipe(map(() => void 0));
  }

  /** PATCH /api/v1/usuarios/{id}/reactivar - Reactivar usuario. */
  reactivarUsuario(usuarioId: number): Observable<void> {
    return this.http
      .patch<ApiResponse<void>>(`${this.base}/${usuarioId}/reactivar`, {})
      .pipe(map(() => void 0));
  }

  /** GET /api/v1/usuarios/{id} - Obtener usuario por ID. */
  obtenerPorId(usuarioId: number): Observable<UsuarioMantenimientoResponseDto> {
    return this.http
      .get<ApiResponse<UsuarioMantenimientoResponseDto>>(`${this.base}/${usuarioId}`)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/usuarios/username/{username} - Obtener usuario por username. */
  obtenerPorUsername(username: string): Observable<UsuarioMantenimientoResponseDto> {
    return this.http
      .get<ApiResponse<UsuarioMantenimientoResponseDto>>(`${this.base}/username/${username}`)
      .pipe(map((r) => r.data!));
  }

  /** GET /api/v1/usuarios/buscar - Búsqueda paginada y filtrada de usuarios. */
  buscar(filtro?: UsuarioFiltroRequestDto): Observable<PagedResult<UsuarioMantenimientoResponseDto>> {
    let params = new HttpParams();
    if (filtro) {
      if (filtro.termino?.trim()) params = params.set('termino', filtro.termino.trim());
      if (filtro.roleId !== undefined && filtro.roleId !== null) params = params.set('roleId', String(filtro.roleId));
      if (filtro.activo !== undefined && filtro.activo !== null) params = params.set('activo', String(filtro.activo));
      if (filtro.page !== undefined && filtro.page !== null) params = params.set('page', String(filtro.page));
      if (filtro.size !== undefined && filtro.size !== null) params = params.set('size', String(filtro.size));
    }
    return this.http
      .get<ApiResponse<UsuarioMantenimientoResponseDto[]>>(`${this.base}/buscar`, { params })
      .pipe(
        map((r) => ({
          content: r.data ?? [],
          totalElements: r.meta?.totalElements ?? (r.data ?? []).length,
          meta: r.meta,
        })),
      );
  }

  /** GET /api/v1/usuarios/rol/{rol} - Listar usuarios por rol. */
  listarPorRol(rol: RolNombre): Observable<UsuarioResumenResponseDto[]> {
    return this.http
      .get<ApiResponse<UsuarioResumenResponseDto[]>>(`${this.base}/rol/${rol}`)
      .pipe(map((r) => r.data ?? []));
  }

  /** GET /api/v1/usuarios/{id}/casos-activos/conteo - Contar casos activos asignados. */
  contarCasosActivosAsignados(usuarioId: number): Observable<number> {
    return this.http
      .get<ApiResponse<number>>(`${this.base}/${usuarioId}/casos-activos/conteo`)
      .pipe(map((r) => r.data ?? 0));
  }

  /** GET /api/v1/usuarios/roles - Catálogo de roles disponibles. */
  listarRoles(): Observable<RolResponseDto[]> {
    return this.http
      .get<ApiResponse<RolResponseDto[]>>(`${this.base}/roles`)
      .pipe(map((r) => r.data ?? []));
  }

  /** DELETE /api/v1/usuarios/{id} - Eliminar usuario. */
  eliminar(usuarioId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${usuarioId}`);
  }
}
