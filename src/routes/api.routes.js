const express = require('express');
const asyncHandler = require('../utils/asyncHandler');

const controladorTipoCalificacion = require('../controllers/tipoCalificacion.controller');
const controladorCalificacion = require('../controllers/calificacion.controller');
const controladorEstudiante = require('../controllers/estudiante.controller');
const controladorCambioCurso = require('../controllers/cambioCurso.controller');

const router = express.Router();

// Endpoints de configuracion y administracion de tipos de calificacion.
router.get('/tipo-calificacion', asyncHandler(controladorTipoCalificacion.listar));
router.post('/tipo-calificacion', asyncHandler(controladorTipoCalificacion.crear));
router.post('/tipo-calificacion/:id/activar', asyncHandler(controladorTipoCalificacion.activar));

// Endpoint de carga dinamica de calificaciones por periodo.
router.post('/calificaciones/dinamico', asyncHandler(controladorCalificacion.guardarCalificacionDinamica));

// Endpoints de inscripcion y trayectoria academica.
router.post('/inscripciones/inicial', asyncHandler(controladorEstudiante.crearInscripcionInicial));
router.post('/inscripciones/nuevo-ciclo', asyncHandler(controladorEstudiante.crearInscripcionNuevoCiclo));

// Endpoint de ejecucion efectiva de cambio de curso.
router.post('/cambios-curso/:id/ejecutar', asyncHandler(controladorCambioCurso.ejecutar));

module.exports = router;
