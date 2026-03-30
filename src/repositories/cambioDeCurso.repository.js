const CambioDeCurso = require('../model/CambioDeCurso');

class CambioDeCursoRepository {
  // Obtiene la solicitud de cambio por su identificador.
  async obtenerPorId(idCambioDeCurso) {
    return CambioDeCurso.findById(idCambioDeCurso).exec();
  }

  // Persiste cambios de estado o datos calculados de la solicitud.
  async guardar(documentoCambio) {
    return documentoCambio.save();
  }
}

module.exports = new CambioDeCursoRepository();
