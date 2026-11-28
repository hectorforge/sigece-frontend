/**
 * SIGECE - Mensajes de validación centralizados (fuente de verdad: Backend).
 *
 * Cada mensaje es IDÉNTICO al `message` que emite el Backend en sus DTOs de
 * entrada (`jakarta.validation.constraints.*`) y en el `ErrorCatalog`.
 * Al usarlos desde el Frontend, el usuario ve exactamente lo que la API
 * rechazaría, sin duplicar mensajes ni inventar textos.
 */
export const VALIDATION_MESSAGES = {
  // ── Comunes ──
  requerido: 'es obligatorio',
  max: (max: number) => `no debe superar los ${max} caracteres`,
  min: (min: number) => `debe tener al menos ${min} caracteres`,
  rango: (min: number, max: number) => `debe tener entre ${min} y ${max} caracteres`,
  soloNumeros: 'debe contener solo dígitos numéricos',
  noSoloEspacios: 'no puede contener únicamente espacios',
  correoInvalido: 'tiene un formato inválido',

  // ── Auth ──
  auth: {
    usernameRequerido: 'El nombre de usuario es obligatorio',
    passwordRequerido: 'La contraseña es obligatoria',
  },

  // ── Usuarios ──
  usuario: {
    nombresRequerido: 'Los nombres son obligatorios',
    nombresMax: 'Los nombres no deben superar los 100 caracteres',
    apellidosRequerido: 'Los apellidos son obligatorios',
    apellidosMax: 'Los apellidos no deben superar los 100 caracteres',
    dniRequerido: 'El DNI es obligatorio',
    dniPatron: 'El DNI debe tener entre 8 y 15 dígitos numéricos',
    correoRequerido: 'El correo es obligatorio',
    correoInvalido: 'El correo tiene un formato inválido',
    correoMax: 'El correo no debe superar los 150 caracteres',
    usernameRequerido: 'El nombre de usuario es obligatorio',
    usernameMax: 'El nombre de usuario no debe superar los 50 caracteres',
    passwordRequerido: 'La contraseña es obligatoria',
    passwordMin: 'La contraseña debe tener al menos 8 caracteres',
    telefonoMax: 'El teléfono no debe superar los 20 caracteres',
    rolRequerido: 'El rol es obligatorio',
    activoRequerido: 'El estado activo es obligatorio',
  },

  // ── Estudiantes ──
  estudiante: {
    codigoSiagieRequerido: 'El código SIAGIE es obligatorio',
    codigoSiagieMax: 'El código SIAGIE no debe superar los 20 caracteres',
    nombresRequerido: 'Los nombres son obligatorios',
    nombresMax: 'Los nombres no deben superar los 100 caracteres',
    apellidosRequerido: 'Los apellidos son obligatorios',
    apellidosMax: 'Los apellidos no deben superar los 100 caracteres',
    fechaNacimientoRequerido: 'La fecha de nacimiento es obligatoria',
    fechaNacimientoPasada: 'La fecha de nacimiento debe ser anterior a la fecha actual',
    aulaRequerido: 'El aula es obligatoria',
  },

  // ── Apoderados ──
  apoderado: {
    nombresRequerido: 'Los nombres son obligatorios',
    nombresMax: 'Los nombres no deben superar los 100 caracteres',
    apellidosRequerido: 'Los apellidos son obligatorios',
    apellidosMax: 'Los apellidos no deben superar los 100 caracteres',
    tipoDocumentoRequerido: 'El tipo de documento es obligatorio',
    numeroDocumentoRequerido: 'El número de documento es obligatorio',
    numeroDocumentoRango: 'El número de documento debe tener entre 8 y 15 caracteres',
    telefonoRequerido: 'El teléfono es obligatorio',
    telefonoMax: 'El teléfono no debe superar los 20 caracteres',
    correoRequerido: 'El correo es obligatorio',
    correoInvalido: 'El formato del correo es inválido',
    correoMax: 'El correo no debe superar los 150 caracteres',
  },

  // ── Incidentes ──
  incidente: {
    tipoIncidenciaRequerido: 'El tipo de incidencia es obligatorio',
    gravedadRequerida: 'La gravedad inicial es obligatoria',
    descripcionRequerida: 'La descripción de los hechos es obligatoria',
    lugarRequerido: 'El lugar es obligatorio',
    lugarMax: 'El lugar no debe superar los 150 caracteres',
    fechaOcurrenciaRequerida: 'La fecha de ocurrencia es obligatoria',
  },

  cambiarEstado: {
    nuevoEstadoRequerido: 'El nuevo estado es obligatorio',
    motivoRequerido: 'El motivo del cambio de estado es obligatorio',
  },

  cerrarCaso: {
    actaRequerida: 'El acta de cierre es obligatoria',
    actaMin: 'El acta de cierre debe tener al menos 10 caracteres',
    conclusionesRequeridas: 'Las conclusiones finales son obligatorias',
  },

  gravedad: {
    gravedadRequerida: 'El nivel de gravedad es obligatorio',
    justificacionRequerida: 'La justificación técnica es obligatoria',
  },

  // ── Seguimiento ──
  accionSeguimiento: {
    tipoAccionRequerido: 'El tipo de acción es obligatorio',
    descripcionRequerida: 'La descripción de la medida o acuerdo es obligatoria',
  },

  accionEstado: {
    nuevoEstadoRequerido: 'El nuevo estado es obligatorio',
  },

  accionRevision: {
    nuevaFechaRequerida: 'La nueva fecha de revisión es obligatoria',
    nuevaFechaFutura: 'La fecha reprogramada debe ser posterior al día de hoy',
    justificacionRequerida: 'La justificación de la postergación es obligatoria',
  },

  // ── Aulas ──
  aula: {
    nivelRequerido: 'El nivel es obligatorio',
    anioRequerido: 'El año es obligatorio',
    anioRango: 'Año entre 2000 y 2100',
    gradoRequerido: 'El grado es obligatorio',
    seccionRequerido: 'La sección es obligatoria',
    tutorRequerido: 'Debes seleccionar un docente de la lista o limpiar el campo',
  },

  // ── Tipos de incidencia ──
  tipoIncidencia: {
    nombreRequerido: 'El nombre del tipo de incidencia es obligatorio',
    nombreMin: 'El nombre debe tener al menos 3 caracteres',
    nombreMax: 'El nombre no debe superar los 100 caracteres',
    categoriaRequerido: 'La categoría SíSeVe es obligatoria',
    descripcionRequerida: 'La descripción es obligatoria',
    descripcionMax: 'La descripción no debe superar los 255 caracteres',
    activoRequerido: 'Debe indicar si está activo',
    gravedadRequerida: 'La gravedad es obligatoria',
  },

  // ── Cambio de contraseña ──
  cambioPassword: {
    passwordActualRequerido: 'La contraseña actual es obligatoria',
    passwordNuevoRequerido: 'La nueva contraseña es obligatoria',
    passwordNuevoRango: 'La nueva contraseña debe tener entre 8 y 50 caracteres',
    confirmacionRequerida: 'Debe confirmar la nueva contraseña',
    passwordMismatch: 'Las contraseñas no coinciden',
  },

  // ── Notificaciones ──
  notificacion: {
    estudianteRequerido: 'El estudiante es obligatorio',
    tipoNotificacionRequerido: 'El tipo de notificación es obligatorio',
    telefonoDestinoRequerido: 'El número de teléfono de destino es obligatorio',
    telefonoDestinoMax: 'El número de teléfono no debe superar los 20 caracteres',
    asuntoRequerido: 'El asunto del mensaje es obligatorio',
    asuntoMax: 'El asunto no debe superar los 150 caracteres',
    mensajeRequerido: 'El mensaje de prueba es obligatorio',
    mensajeRequeridoPrueba: 'El mensaje de prueba es obligatorio',
    destinoMax: 'El destino no debe superar los 150 caracteres',
    estadoEnvioRequerido: 'El nuevo estado de envío es obligatorio',
    detalleResultadoMax: 'El detalle de resultado no debe superar los 500 caracteres',
    idTransaccionMax: 'El ID de transacción no debe superar los 150 caracteres',
    incidenteRequerido: 'El incidente es obligatorio',
    origenRequerido: 'El origen es obligatorio',
    codigoPlantillaRequerido: 'El código de plantilla es obligatorio',
  },

  // ── SíSeVe ──
  siseve: {
    codigoSiseveRequerido: 'El código SíSeVe es obligatorio',
    codigoSisevePatron: 'El código SíSeVe no puede estar vacío',
    modoDerivacionRequerido: 'El modo de derivación es obligatorio',
  },

  // ── Involucrados ──
  involucrado: {
    estudianteRequerido: 'Debe seleccionar un estudiante',
    rolInvolucradoRequerido: 'El rol del involucrado es obligatorio',
  },

  // ── Evidencias ──
  evidencia: {
    descripcionRequerida: 'La descripción es obligatoria',
    descripcionMin: 'La descripción debe tener al menos 3 caracteres',
    descripcionMax: 'La descripción no debe superar los 500 caracteres',
  },

  // ── Asignar apoderado ──
  asignarApoderado: {
    apoderadoRequerido: 'Seleccione un apoderado de la lista',
  },
} as const;

export type ValidationMessageKey = keyof typeof VALIDATION_MESSAGES;
