const servicioCargo = require('../services/cargo.service');

class CargoController {
  // Renderiza formulario de solicitud de cargo para personal activo.
  mostrarFormulario = async (req, res) => {
    res.render('pages/cargo-solicitud', {
      titulo: 'Solicitar cargo',
      formData: {},
      error: null
    });
  };

  // Procesa la solicitud, muestra errores funcionales en la vista y delega errores tecnicos.
  crearSolicitud = async (req, res, next) => {
    try {
      await servicioCargo.crearSolicitud({
        personalId: req.user._id,
        escuelaId: req.user.escuelaId,
        ...req.body
      });

      req.session.flash = {
        type: 'success',
        message: 'Solicitud de cargo enviada para aprobacion.'
      };
      res.redirect('/dashboard');
    } catch (error) {
      if (error.name !== 'HttpError') {
        return next(error);
      }

      return res.status(error.statusCode).render('pages/cargo-solicitud', {
        titulo: 'Solicitar cargo',
        formData: req.body,
        error: error.message
      });
    }
  };

  // Lista solicitudes pendientes para decision administrativa.
  listarPendientes = async (req, res) => {
    const cargosPendientes = await servicioCargo.listarPendientes(req.user.escuelaId);
    res.render('pages/admin-cargos-aprobaciones', {
      titulo: 'Aprobaciones de cargos',
      pendientes: cargosPendientes
    });
  };

  // Aprueba una solicitud puntual de cargo.
  aprobar = async (req, res) => {
    await servicioCargo.actualizarEstado(req.params.id, 'Activo');
    req.session.flash = { type: 'success', message: 'Cargo aprobado correctamente.' };
    res.redirect('/admin/cargos/revision');
  };

  // Rechaza una solicitud puntual de cargo.
  rechazar = async (req, res) => {
    await servicioCargo.actualizarEstado(req.params.id, 'Rechazado');
    req.session.flash = { type: 'danger', message: 'Solicitud de cargo rechazada.' };
    res.redirect('/admin/cargos/revision');
  };
}

module.exports = new CargoController();