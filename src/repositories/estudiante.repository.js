const Estudiante = require('../model/Estudiante');

class EstudianteRepository {
  // Obtiene el estudiante completo por id para trabajar sobre sus inscripciones.
  async obtenerPorId(estudianteId) {
    return Estudiante.findById(estudianteId).exec();
  }

  // Persiste cambios en el documento de estudiante luego de reglas de negocio.
  async guardar(documentoEstudiante) {
    return documentoEstudiante.save();
  }
}

module.exports = new EstudianteRepository();
