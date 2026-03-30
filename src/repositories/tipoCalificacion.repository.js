const TipoCalificacion = require('../model/TipoCalificacion');

class TipoCalificacionRepository {
  // Crea una configuracion de tipo de calificacion en estado inactivo.
  async crear(datosTipoCalificacion) {
    return TipoCalificacion.create(datosTipoCalificacion);
  }

  // Activa un tipo y desactiva previamente los activos de la misma escuela.
  async activar(tipoCalificacionId, escuelaId) {
    await TipoCalificacion.updateMany({ escuelaId, esActivo: true }, { esActivo: false }).exec();
    return TipoCalificacion.findByIdAndUpdate(
      tipoCalificacionId,
      { esActivo: true },
      { new: true }
    ).exec();
  }

  // Lista todos los tipos de una escuela priorizando los mas recientes.
  async obtenerPorEscuela(escuelaId) {
    return TipoCalificacion.find({ escuelaId }).sort({ createdAt: -1 }).exec();
  }
}

module.exports = new TipoCalificacionRepository();
