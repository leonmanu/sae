const Calificacion = require('../model/Calificacion');

class CalificacionRepository {
  // Inserta una nueva calificacion de periodo en el documento existente o crea uno nuevo
  // cuando la combinacion estudiante/asignatura/ciclo todavia no fue registrada.
  async agregarCalificacionDePeriodo(filtro, actualizacion) {
    return Calificacion.findOneAndUpdate(filtro, actualizacion, { new: true, upsert: true }).exec();
  }

  // Actualiza el bloque de nota final usando el id del documento para mantener
  // la operacion puntual y evitar recalcular filtros compuestos.
  async actualizarNotaFinalPorId(idCalificacion, datosNotaFinal) {
    return Calificacion.findByIdAndUpdate(idCalificacion, datosNotaFinal, { new: true }).exec();
  }
}

module.exports = new CalificacionRepository();
