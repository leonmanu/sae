const Cargo = require('../model/Cargo');

class CargoRepository {
  // Crea una nueva solicitud de cargo en estado pendiente.
  async crear(datosCargo) {
    return Cargo.create(datosCargo);
  }

  // Obtiene un cargo por id con los datos de personal y persona ya poblados para vista administrativa.
  async obtenerPorId(idCargo) {
    return Cargo.findById(idCargo).populate({ path: 'personalId', populate: { path: 'personaId' } }).exec();
  }

  // Lista las solicitudes pendientes de una escuela para el panel de aprobaciones.
  async listarPendientesPorEscuela(escuelaId) {
    return Cargo.find({ escuelaId, estado: 'Pendiente' })
      .populate({ path: 'personalId', populate: { path: 'personaId' } })
      .sort({ createdAt: 1 })
      .exec();
  }

  // Actualiza el estado de una solicitud puntual y devuelve el documento actualizado.
  async actualizarEstadoPorId(idCargo, estadoNuevo) {
    return Cargo.findByIdAndUpdate(idCargo, { estado: estadoNuevo }, { new: true })
      .populate({ path: 'personalId', populate: { path: 'personaId' } })
      .exec();
  }
}

module.exports = new CargoRepository();