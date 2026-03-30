const Curso = require('../model/Curso');

class CursoRepository {
  // Obtiene un curso por id incluyendo relaciones necesarias para snapshots de inscripcion.
  async obtenerPorId(cursoId) {
    return Curso.findById(cursoId)
      .populate('gradoDivisionId')
      .populate('orientacionId')
      .populate('turnoId')
      .exec();
  }

  // Busca entre cursos activos del ciclo y escuela el que corresponde al grado pedido.
  async obtenerCursoPorGradoYCiclo(gradoPrincipal, cLectivoId, escuelaId) {
    const cursosActivos = await Curso.find({ cLectivoId, escuelaId, activo: true })
      .populate('gradoDivisionId')
      .populate('orientacionId')
      .populate('turnoId')
      .exec();

    return cursosActivos.find(
      (curso) => curso.gradoDivisionId && curso.gradoDivisionId.grado === Number(gradoPrincipal)
    );
  }
}

module.exports = new CursoRepository();
