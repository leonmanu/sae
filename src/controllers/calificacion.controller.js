const servicioCalificacion = require('../services/calificacion.service');

class CalificacionController {
  // El controlador solo coordina HTTP: recibe datos, delega la regla de negocio
  // al servicio y devuelve la respuesta con el estado adecuado.
  guardarCalificacionDinamica = async (req, res) => {
    const calificacionGuardada = await servicioCalificacion.guardarCalificacionDinamica(req.body);
    res.status(201).json(calificacionGuardada);
  };
}

module.exports = new CalificacionController();
