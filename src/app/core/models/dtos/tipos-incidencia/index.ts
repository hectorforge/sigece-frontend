import { CategoriaSiseve, Gravedad } from '../../enums';

/** Datos de entrada para registrar o actualizar un tipo de incidencia. */
export interface TipoIncidenciaRequestDto {
  nombre: string;
  categoriaSiseve: CategoriaSiseve;
  gravedadBase: Gravedad;
  descripcion: string | null;
}

/** Datos de salida con la información de un tipo de incidencia. */
export interface TipoIncidenciaResponseDto {
  id: number;
  nombre: string;
  categoriaSiseve: CategoriaSiseve;
  gravedadBase: Gravedad;
  descripcion: string | null;
  activo: boolean;
}

/** Criterios de búsqueda y paginación para listar tipos de incidencia. */
export interface TipoIncidenciaFiltroRequestDto {
  termino?: string | null;
  categoriaSiseve?: CategoriaSiseve | null;
  gravedadBase?: Gravedad | null;
  page?: number;
  size?: number;
}
