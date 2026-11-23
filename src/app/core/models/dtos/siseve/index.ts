import { Gravedad, ModoDerivacion } from '../../enums';

/** Datos de entrada para registrar la derivación de un caso a SíSeVe. */
export interface SiseveDerivacionRequestDto {
  codigoSiseve: string;
  modoDerivacion: ModoDerivacion;
  observacionesSiseve?: string;
}

/** Datos de salida con la información de la derivación a SíSeVe. */
export interface SiseveDerivacionResponseDto {
  id: string;
  codigoCaso: string;
  reportadoSiseve: boolean;
  codigoSiseve: string;
  fechaReporteSiseve: string;
  observacionesSiseve: string | null;
  derivadoPor: string | null;
}

/** Datos de salida con la evaluación de la obligatoriedad de derivación. */
export interface SiseveEvaluacionResponseDto {
  incidenteId: string;
  codigoCaso: string;
  derivacionObligatoria: boolean;
  baseLegal: string;
  recomendacionTecnica: string;
}

/** Datos de salida de un caso pendiente de derivación a SíSeVe. */
export interface SisevePendienteResponseDto {
  incidenteId: string;
  codigoCaso: string;
  tipoIncidenciaNombre: string;
  gravedad: Gravedad;
  fechaOcurrencia: string;
  diasTranscurridos: number;
}
