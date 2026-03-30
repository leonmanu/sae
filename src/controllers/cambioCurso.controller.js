const servicioCambioCurso = require('../services/cambioCurso.service');

class CambioCursoController {
  // Ejecuta un cambio de curso aprobado y devuelve la nueva inscripcion generada.
  ejecutar = async (req, res) => {
    const { id } = req.params;
    const resultadoOperacion = await servicioCambioCurso.ejecutarCambioDeCurso(id);
    res.json(resultadoOperacion);
  };
}

module.exports = new CambioCursoController();
