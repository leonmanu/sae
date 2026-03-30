const Asignatura = require('../model/Asignatura');

class AsignaturaRepository {
  // Devuelve asignaturas activas de un grado y escuela ordenadas para carga academica.
  async obtenerPorGrado(grado, escuelaId) {
    return Asignatura.find({ grado, escuelaId, activo: true }).sort({ orden: 1 }).exec();
  }
}

module.exports = new AsignaturaRepository();
