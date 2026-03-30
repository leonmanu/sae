const servicioEstudiante = require('../services/estudiante.service');

class EstudianteController {
  // Crea la inscripcion inicial de un estudiante en un curso y ciclo lectivo.
  crearInscripcionInicial = async (req, res) => {
    const { estudianteId, cursoId, cLectivoId } = req.body;
    const inscripcionCreada = await servicioEstudiante.crearInscripcionInicial(
      estudianteId,
      cursoId,
      cLectivoId
    );
    res.status(201).json(inscripcionCreada);
  };

  // Crea la inscripcion de un nuevo ciclo arrastrando o recalculando condiciones academicas.
  crearInscripcionNuevoCiclo = async (req, res) => {
    const { estudianteId, cLectivoNuevoId, gradoPrincipalNuevo } = req.body;
    const inscripcionCreada = await servicioEstudiante.crearInscripcionNuevoCiclo(
      estudianteId,
      cLectivoNuevoId,
      gradoPrincipalNuevo
    );

    res.status(201).json(inscripcionCreada);
  };
}

module.exports = new EstudianteController();
