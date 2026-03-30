const usuarioService = require('../services/usuario.service');

class RegistroController {
  mostrarFormulario = async (req, res) => {
    res.render('pages/registro-personal', {
      titulo: 'Completar registro',
      user: req.user,
      formData: {},
      error: null
    });
  };

  finalizarAltaDocente = async (req, res, next) => {
    try {
      const usuarioPersistido = await usuarioService.finalizarAltaDocente(req.user, req.body);

      const usuarioSesion = usuarioService.construirSesion(usuarioPersistido, {
        name: {
          givenName: req.user?.given_name,
          familyName: req.user?.family_name
        },
        displayName: [req.user?.given_name, req.user?.family_name].filter(Boolean).join(' '),
        photos: req.user?.picture ? [{ value: req.user.picture }] : []
      });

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
        message: 'Registro enviado. Tu cuenta quedo en estado pendiente de aprobacion.'
      };

      return res.redirect('/dashboard');
    } catch (error) {
      if (error.name !== 'HttpError') {
        return next(error);
      }

      return res.status(error.statusCode).render('pages/registro-personal', {
        titulo: 'Completar registro',
        user: req.user,
        formData: req.body,
        error: error.message
      });
    }
  };
}

module.exports = new RegistroController();
