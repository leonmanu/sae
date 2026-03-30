const cargoRepo = require('../repositories/cargo.repository');
const personalRepo = require('../repositories/personal.repository');
const HttpError = require('../utils/httpError');

class CargoService {
  // Crea una solicitud de cargo validando datos minimos y estado del personal solicitante.
  crearSolicitud = async (datosSolicitud) => {
    const nombreCargo = String(datosSolicitud.nombreCargo || '').trim();
    const situacionRevista = String(datosSolicitud.situacionRevista || '').trim();

    if (!nombreCargo || !situacionRevista) {
      throw new HttpError('Debe completar nombre del cargo y situacion de revista', 400);
    }

    // Se verifica que el personal exista y este habilitado para operar.
    const personal = await personalRepo.obtenerPorId(datosSolicitud.personalId);
    if (!personal) {
      throw new HttpError('Personal no encontrado', 404);
    }

    if (personal.estado !== 'Activo') {
      throw new HttpError('Solo el personal activo puede solicitar cargos', 403);
    }

    return cargoRepo.crear({
      personalId: personal._id,
      escuelaId: datosSolicitud.escuelaId,
      nombreCargo,
      situacionRevista,
      estado: 'Pendiente'
    });
  };

  // Lista solicitudes pendientes de una escuela para el panel de aprobaciones.
  listarPendientes = async (escuelaId) => {
    return cargoRepo.listarPendientesPorEscuela(escuelaId);
  };

  // Actualiza estado de solicitud y valida que el registro exista.
  actualizarEstado = async (idCargo, estadoNuevo) => {
    const cargo = await cargoRepo.actualizarEstadoPorId(idCargo, estadoNuevo);
    if (!cargo) {
      throw new HttpError('Cargo no encontrado', 404);
    }

    return cargo;
  };

  aprobarParaPersonal = async (idCargo, idPersonal, escuelaId) => {
    const cargo = await cargoRepo.obtenerPorId(idCargo);
    if (!cargo) {
      throw new HttpError('Cargo no encontrado', 404);
    }

    if (String(cargo.escuelaId) !== String(escuelaId)) {
      throw new HttpError('El cargo no pertenece a la escuela actual', 403);
    }

    if (String(cargo.personalId?._id || cargo.personalId) !== String(idPersonal)) {
      throw new HttpError('El cargo seleccionado no pertenece al personal aprobado', 400);
    }

    if (cargo.estado !== 'Pendiente') {
      throw new HttpError('El cargo seleccionado no esta en estado pendiente', 400);
    }

    return cargoRepo.actualizarEstadoPorId(idCargo, 'Activo');
  };
}

module.exports = new CargoService();