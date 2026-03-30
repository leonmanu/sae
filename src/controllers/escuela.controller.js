const escuelaService = require('../services/escuela.service');
const usuarioService = require('../services/usuario.service');

class EscuelaController {
  inferirNumeroDesdeNombre = (nombreCuenta) => {
    const texto = String(nombreCuenta || '');
    const match = texto.match(/(?:\bN(?:RO)?\.?\s*|\bEES\s*)(\d{1,6})/i) || texto.match(/\b(\d{1,6})\b/);
    return match ? match[1] : '';
  };

  mostrarFormularioRegistro = async (req, res) => {
    const nombreCuenta = req.user?.display_name || req.user?.given_name || '';

    return res.render('pages/admin-registrar-escuela', {
      titulo: 'Registrar escuela',
      formData: {
        nombre: nombreCuenta,
        numero: this.inferirNumeroDesdeNombre(nombreCuenta),
        email: req.user?.email || ''
      },
      error: null
    });
  };

  registrarEscuela = async (req, res, next) => {
    try {
      const { usuario } = await escuelaService.registrarEscuelaInstitucional(
        req.user,
        req.body
      );

      const usuarioSesion = usuarioService.construirSesion(usuario);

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
        type: 'success',
        message: 'Escuela registrada correctamente. Tu cuenta institucional ya esta activa.'
      };

      return res.redirect('/dashboard');
    } catch (error) {
      if (error.name !== 'HttpError') {
        return next(error);
      }

      return res.status(error.statusCode).render('pages/admin-registrar-escuela', {
        titulo: 'Registrar escuela',
        formData: req.body,
        error: error.message
      });
    }
  };
}

module.exports = new EscuelaController();