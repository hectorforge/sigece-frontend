import { UsuarioMantenimientoResponseDto } from '../usuarios';

/** Credenciales de entrada para iniciar sesión. */
export interface LoginRequestDto {
  username: string;
  password: string;
}

/** Datos para renovar el token de acceso mediante refresh token. */
export interface RefreshTokenRequestDto {
  refreshToken: string;
}

/** Datos para cambio de contraseña del usuario autenticado. */
export interface CambioPasswordRequestDto {
  passwordActual: string;
  nuevoPassword: string;
  confirmacionPassword: string;
}

/** Respuesta de autenticación con tokens y datos de usuario. */
export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  usuario: UsuarioMantenimientoResponseDto;
}
