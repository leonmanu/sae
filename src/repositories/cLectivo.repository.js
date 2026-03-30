const CLectivo = require('../model/CLectivo');

class CLectivoRepository {
  // Obtiene el ciclo lectivo con el tipo de calificacion poblado para resolver reglas de carga.
  async obtenerConTipoCalificacion(cLectivoId) {
    return CLectivo.findById(cLectivoId).populate('tipoCalificacionId').exec();
  }
}

module.exports = new CLectivoRepository();
