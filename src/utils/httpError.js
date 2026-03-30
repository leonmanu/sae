class HttpError extends Error {
  // Error de dominio HTTP con codigo de estado explicito para respuestas controladas.
  constructor(mensaje, codigoEstado = 400) {
    super(mensaje);
    this.name = 'HttpError';
    this.statusCode = codigoEstado;
  }
}

module.exports = HttpError;
