const servicioTipoCalificacion = require('../services/tipoCalificacion.service');

class TipoCalificacionController {
  // Crea una nueva estructura de tipo de calificacion para una escuela.
  crear = async (req, res) => {
    const escuelaId = req.body.escuelaId || process.env.ESCUELA_ID;
    const tipoCreado = await servicioTipoCalificacion.crearTipoCalificacion({
      ...req.body,
      escuelaId
    });

    res.status(201).json(tipoCreado);
  };

  // Activa una version de tipo de calificacion para la escuela indicada.
  activar = async (req, res) => {
    const { id } = req.params;
    const escuelaId = req.body.escuelaId || process.env.ESCUELA_ID;

    const tipoActivado = await servicioTipoCalificacion.activarTipoCalificacion(id, escuelaId);
    res.json(tipoActivado);
  };

  // Lista tipos de calificacion asociados a una escuela.
  listar = async (req, res) => {
    const escuelaId = req.query.escuelaId || process.env.ESCUELA_ID;
    const tipos = await servicioTipoCalificacion.listarPorEscuela(escuelaId);
    res.json(tipos);
  };
}

module.exports = new TipoCalificacionController();
