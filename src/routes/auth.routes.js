const express = require('express');
const passport = require('../config/passport');
const router = express.Router();

// Iniciar flujo OAuth con Google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Callback de Google 
router.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: '/auth/error',
    failureMessage: true
  }),
  (req, res) => {
    const usuario = req.user;

    // 1. CASO PERSONAL NUEVO: Necesita completar CUIL/DNI
    if (usuario?.needsRegistration) {
      return res.redirect('/registro/completar');
    }

    // 2. CASO INSTITUCIÓN NUEVA: La cuenta existe pero la Escuela no se creó
    if (usuario?.tipoUsuario === 'INSTITUCION' && usuario?.estado === 'CONFIGURACION_PENDIENTE') {
      return res.redirect('/admin/registrar-escuela');
    }

    // 3. CASO PERSONAL PENDIENTE: Ya se registró pero la escuela no lo aprobó
    if (usuario?.tipoUsuario === 'PERSONAL' && usuario?.estado === 'PENDIENTE_APROBACION') {
      return res.render('pages/espera-aprobacion', { 
        titulo: 'Cuenta en revisión',
        mensaje: 'Tu perfil está siendo verificado por la institución.' 
      });
    }

    // 4. CASO ÉXITO: Usuario activo (Personal o Institución)
    return res.redirect('/dashboard');
  }
);

// Página de error de login
router.get('/error', (req, res) => {
  const mensajes = req.session?.messages || [];
  const mensaje = mensajes[mensajes.length - 1] || 'No se pudo iniciar sesión con Google.';
  req.session.messages = [];
  res.render('pages/auth-error', { titulo: 'Error de acceso', mensaje });
});

// Logout
router.get('/logout', (req, res, next) => {
  req.logout((error) => {
    if (error) return next(error);
    
    req.session.destroy(() => {
      res.clearCookie('connect.sid');
      res.redirect('/');
    });
  });
});

module.exports = router;