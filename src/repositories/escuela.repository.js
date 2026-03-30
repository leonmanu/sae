const Escuela = require('../model/Escuela');

class EscuelaRepository {
  async obtenerPorCue(cue) {
    return Escuela.findOne({ cue }).exec();
  }

  async crear(datosEscuela) {
    return Escuela.create(datosEscuela);
  }

  async eliminarPorId(escuelaId) {
    return Escuela.findByIdAndDelete(escuelaId).exec();
  }

  // Marca el tipo de calificacion activo y lo incorpora al historial de tipos usados.
  async actualizarTipoCalificacionActivo(escuelaId, tipoCalificacionId) {
    return Escuela.findByIdAndUpdate(
      escuelaId,
      {
        tipoCalificacionActivoId: tipoCalificacionId,
        $addToSet: { tiposCalificacionesUsados: tipoCalificacionId }
      },
      { new: true }
    ).exec();
  }

  // Devuelve configuracion de escuela con el tipo activo poblado para vistas o reglas.
  async obtenerConfiguracionPorId(escuelaId) {
    return Escuela.findById(escuelaId).populate('tipoCalificacionActivoId').exec();
  }

  // Obtiene la primera escuela activa como fallback de configuracion inicial.
  async obtenerPrimeraActiva() {
    return Escuela.findOne({ activo: true }).sort({ createdAt: 1 }).exec();
  }
}

module.exports = new EscuelaRepository();
