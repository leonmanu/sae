// rutasWeb.js - Definición de los caminos (URLs) del sistema
const express = require('express');
const router = express.Router();

// Importamos los controladores
const webController = require('../controllers/web.controller');
const personalController = require('../controllers/personal.controller');
const registroController = require('../controllers/registro.controller');
const cargoController = require('../controllers/cargo.controller');
const escuelaController = require('../controllers/escuela.controller');
const academicoController = require('../controllers/academico.controller');

// --- IMPORTANTE: Sincronizamos los nombres de los "Porteros" ---
// Usamos los nombres exactos que tenés en auth.middleware.js
const {
  requerirAutenticacion,
  requerirRegistroPendiente,
  requerirInstitucion,    // Este es tu "verificarEsDirectivo"
  requerirInstitucionPendiente,
  requerirPersonalActivo  // Este es tu "verificarPersonalActivo"
} = require('../middleware/auth.middleware');

// --- RUTAS PÚBLICAS ---
router.get('/', webController.mostrarInicio);

// --- RUTAS PROTEGIDAS ---
router.get('/panel-principal', requerirAutenticacion, webController.mostrarPanel);
router.get('/dashboard', requerirAutenticacion, webController.mostrarPanel);

// Completar registro
router.get('/registro/completar', requerirRegistroPendiente, registroController.mostrarFormulario);
router.post('/registro/completar', requerirRegistroPendiente, registroController.finalizarAltaDocente);

// --- RUTAS DE ADMINISTRACIÓN (Dirección) ---
router.get('/admin/registrar-escuela', requerirInstitucionPendiente, escuelaController.mostrarFormularioRegistro);
router.post('/admin/registrar-escuela', requerirInstitucionPendiente, escuelaController.registrarEscuela);

router.get('/admin/aprobaciones-pendientes', requerirInstitucion, personalController.listarPendientes);
router.post('/admin/aprobaciones/:id/aprobar', requerirInstitucion, personalController.aprobar);
router.post('/admin/aprobaciones/:id/rechazar', requerirInstitucion, personalController.rechazar);

router.get('/admin/academico', requerirInstitucion, academicoController.mostrarPanel);
router.get('/admin/academico/asignaturas', requerirInstitucion, academicoController.mostrarAsignaturas);
router.post('/admin/academico/asignaturas', requerirInstitucion, academicoController.crearAsignatura);
router.get('/admin/academico/cursos', requerirInstitucion, academicoController.mostrarCursos);
router.post('/admin/academico/cursos', requerirInstitucion, academicoController.crearCurso);
router.get('/admin/academico/estudiantes', requerirInstitucion, academicoController.mostrarEstudiantes);
router.post('/admin/academico/estudiantes', requerirInstitucion, academicoController.crearEstudiante);
router.post('/admin/academico/estudiantes/inscribir', requerirInstitucion, academicoController.inscribirEstudiante);
router.get('/admin/academico/calificaciones', requerirInstitucion, academicoController.mostrarCalificaciones);
router.post('/admin/academico/calificaciones', requerirInstitucion, academicoController.cargarNotaFinal);

// --- GESTIÓN DE CARGOS Y TRAYECTORIAS ---
// Corregido: usamos 'requerirPersonalActivo' que es como se llama en tu middleware
router.get('/cargos/solicitar', requerirPersonalActivo, cargoController.mostrarFormulario);
router.post('/cargos/solicitar', requerirPersonalActivo, cargoController.crearSolicitud);

// Corregido: usamos 'requerirInstitucion' para la revisión de cargos
router.get('/admin/cargos/revision', requerirInstitucion, cargoController.listarPendientes);
router.post('/admin/cargos/revision/:id/aprobar', requerirInstitucion, cargoController.aprobar);
router.post('/admin/cargos/revision/:id/rechazar', requerirInstitucion, cargoController.rechazar);

// Cerrar sesión
router.get('/salir', (pedido, respuesta) => {
    respuesta.redirect('/auth/logout');
});

module.exports = router;