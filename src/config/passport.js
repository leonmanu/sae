const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const usuarioService = require('../services/usuario.service');

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL
    },
    // Estrategia de autenticacion Google que delega todas las reglas de acceso al servicio.
    async (_tokenAcceso, _tokenRefresco, perfilGoogle, finalizar) => {
      try {
        console.log('Perfil Google recibido:', {
          id: perfilGoogle.id,
          displayName: perfilGoogle.displayName,
          emails: perfilGoogle.emails,
          photos: perfilGoogle.photos
        });
        const resultado = await usuarioService.resolverLoginGoogle(perfilGoogle);

        if (!resultado.exito) {
          return finalizar(null, false, { message: resultado.mensaje });
        }

        return finalizar(null, resultado.usuario);
      } catch (error) {
        if (error?.name === 'HttpError') {
          return finalizar(null, false, { message: error.message });
        }

        return finalizar(error);
      }
    }
  )
);

// Serializa una carga minima en sesion para no guardar el documento completo.
passport.serializeUser((usuario, finalizar) => {
  finalizar(null, { tipoCarga: 'usuario', id: usuario._id?.toString?.() || null, usuario });
});

// Reconstruye el usuario de sesion desde la carga serializada.
passport.deserializeUser(async (cargaSesion, finalizar) => {
  try {
    if (!cargaSesion?.id) {
      finalizar(null, cargaSesion?.usuario || false);
      return;
    }

    const usuario = await usuarioService.obtenerPorId(cargaSesion.id);
    if (!usuario) {
      finalizar(null, false);
      return;
    }

    finalizar(null, usuarioService.construirSesion(usuario));
  } catch (error) {
    finalizar(error);
  }
});

module.exports = passport;