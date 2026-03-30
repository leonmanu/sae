const CursoAsignatura = require('../model/CursoAsignatura');

class CursoAsignaturaRepository {
  // Trae asignaturas activas de un curso con la asignatura poblada para armar inscripciones.
  async obtenerPorCurso(cursoId) {
    return CursoAsignatura.find({ cursoId, activo: true })
      .populate('asignaturaId')
      .exec();
  }
}

module.exports = new CursoAsignaturaRepository();
