const express = require('express');
const path = require('path');
const session = require('express-session');
const passport = require('./config/passport');

const rutasWeb = require('./routes/web.routes');
const rutasApi = require('./routes/api.routes');
const rutasAuth = require('./routes/auth.routes');

const app = express();

// Configuracion de motor de vistas EJS y carpeta base de plantillas.
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares base para estaticos y parseo de payloads JSON/form.
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sesiones (memory store por ahora - reemplazar con MongoDB cuando sea necesario)
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'sae-secret-local',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 8
    }
  })
);

// Passport
app.use(passport.initialize());
app.use(passport.session());

// Inyectar usuario y mensajes en todas las vistas EJS
app.use((solicitud, respuesta, siguiente) => {
  respuesta.locals.user = solicitud.user || null;
  respuesta.locals.flash = solicitud.session?.flash || null;
  if (solicitud.session?.flash) {
    delete solicitud.session.flash;
  }
  siguiente();
});

// Montaje de rutas por contexto funcional.
app.use('/auth', rutasAuth);
app.use('/', rutasWeb);
app.use('/api', rutasApi);

// Manejador de rutas no encontradas.
// Manejador de rutas no encontradas - Versión Pedagógica
app.use((solicitud, respuesta) => {
    // Si la petición viene de un navegador, mostramos una página bonita
    if (solicitud.accepts('html')) {
        return respuesta.status(404).render('pages/404', { 
            titulo: 'Página no encontrada - SiGeT' 
        });
    }
    // Si es una petición de datos (API), mandamos el JSON
    respuesta.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejador global de errores para respuestas consistentes.
app.use((error, solicitud, respuesta, siguiente) => {
    console.error(error);
    respuesta.status(error.statusCode || 500).json({
        error: error.message || 'Error interno del servidor'
    });
});

module.exports = app;