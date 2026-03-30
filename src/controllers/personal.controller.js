const servicioPersonal = require('../services/personal.service');
const servicioCargo = require('../services/cargo.service');

class PersonalController {
  // Muestra el formulario de alta de personal para cuentas aun no vinculadas internamente.
  mostrarRegistroCompletar = async (req, res) => {
    console.log('Mostrando formulario de completar registro para usuario:', req.user);
    res.render('pages/registro-personal', {
      titulo: 'Completar registro',
      user: req.user,
      formData: {},
      error: null
    });
  };
  
  // Completa el registro pendiente, regenera la sesion y redirige al panel principal.
  completarRegistro = async (req, res, next) => {
    try {
      const personal = await servicioPersonal.registrarPersonalPendiente(req.user, req.body);
      console.log('Registro completado para usuario:', personal);
      const usuarioSesion = servicioPersonal.construirSesionPersonal(personal);

      await new Promise((resolve, reject) => {
        req.login(usuarioSesion, (errorLogin) => {
          if (errorLogin) {
            reject(errorLogin);
            return;
          }

          resolve();
        });
      });

      req.session.flash = {
        type: 'warning',
        message: 'Registro enviado. Tu cuenta quedo en estado Pendiente hasta ser aprobada por la institucion.'
      };

      res.redirect('/dashboard');
    } catch (error) {
      if (error.name !== 'HttpError') {
        return next(error);
      }

      return res.status(error.statusCode).render('pages/registro-personal', {
        titulo: 'Completar registro',
        formData: req.body,
        error: error.message
      });
    }
  };

  // Lista personal pendiente para aprobaciones institucionales.
  listarPendientes = async (req, res) => {
    const personalPendiente = await servicioPersonal.listarPendientes(req.user.escuelaId);
    const cargosPendientes = await servicioCargo.listarPendientes(req.user.escuelaId);

    const cargosPorPersonal = {};
    cargosPendientes.forEach((cargo) => {
      const idPersonal = String(cargo.personalId?._id || cargo.personalId || '');
      if (!idPersonal) return;
      if (!cargosPorPersonal[idPersonal]) {
        cargosPorPersonal[idPersonal] = [];
      }
      cargosPorPersonal[idPersonal].push(cargo);
    });

    res.render('pages/admin-aprobaciones', {
      titulo: 'Aprobaciones de personal',
      pendientes: personalPendiente,
      cargosPorPersonal
    });
  };

  // Aprueba un registro pendiente de personal.
  aprobar = async (req, res, next) => {
    try {
      const { cargoId } = req.body;
      const origen = req.body.origen || 'PERSONAL_LEGACY';

      await servicioPersonal.actualizarEstadoPendiente(
        req.params.id,
        origen,
        'ACTIVO',
        req.user.escuelaId
      );

      if (cargoId && origen === 'PERSONAL_LEGACY') {
        await servicioCargo.aprobarParaPersonal(
          cargoId,
          req.params.id,
          req.user.escuelaId
        );
      }

      req.session.flash = {
        type: 'success',
        message: cargoId
          ? 'Personal aprobado y cargo vinculado correctamente.'
          : 'Personal aprobado correctamente.'
      };
      res.redirect('/admin/aprobaciones-pendientes');
    } catch (error) {
      if (error.name !== 'HttpError') {
        return next(error);
      }

      req.session.flash = { type: 'danger', message: error.message };
      return res.redirect('/admin/aprobaciones-pendientes');
    }
  };

  // Rechaza un registro pendiente de personal.
  rechazar = async (req, res) => {
    const origen = req.body.origen || 'PERSONAL_LEGACY';
    await servicioPersonal.rechazarPendiente(req.params.id, origen);
    req.session.flash = { type: 'danger', message: 'Solicitud de personal rechazada.' };
    res.redirect('/admin/aprobaciones-pendientes');
  };
}

module.exports = new PersonalController();