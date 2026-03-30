const mongoose = require('mongoose');

// Historial de intentos previos para materias recursadas.
const esquemaIntentoPrevio = new mongoose.Schema(
  {
    cLectivoId: { type: mongoose.Schema.Types.ObjectId, ref: 'CLectivo' },
    notaFinal: Number,
    trayectoriaFinal: String,
    aprobada: Boolean,
    calificacionesCompletas: mongoose.Schema.Types.Mixed
  },
  { _id: false }
);

// Estado academico de una asignatura dentro de una inscripcion.
const esquemaAsignaturaInscrita = new mongoose.Schema(
  {
    asignaturaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asignatura' },
    cursoAsignaturaId: { type: mongoose.Schema.Types.ObjectId, ref: 'CursoAsignatura' },
    asignaturaSnapshot: {
      nombre: String,
      codigo: String,
      orden: Number,
      esObligatoria: Boolean,
      grado: Number
    },
    cursoAsignaturaSnapshot: {
      horario: String,
      aula: String
    },
    gradoOriginal: Number,
    gradoCursado: Number,
    condicion: {
      type: String,
      enum: ['Alumno Regular', 'Alumno Libre', 'Alumno Regular Libre'],
      default: 'Alumno Regular'
    },
    estado: {
      type: String,
      enum: ['Activo', 'Suspendido', 'Aprobado', 'Desaprobado'],
      default: 'Activo'
    },
    aprobada: { type: Boolean, default: false },
    notaFinal: { type: Number, min: 1, max: 10, default: null },
    trayectoriaFinal: String,
    asistenciaTotal: { type: Number, default: 0 },
    asistenciaJustificada: { type: Number, default: 0 },
    porcentajeInasistencia: { type: Number, default: 0 },
    intentosPrevios: [esquemaIntentoPrevio],
    fechaInscripcion: Date,
    fechaBaja: Date,
    razonInscripcion: {
      type: String,
      enum: [
        'Inscripcion Inicial',
        'Cambio Curso',
        'Cambio Curso - Asignatura Nueva',
        'Recursa - Desaprobada Ciclo Anterior',
        'Recuperatorio',
        'Promocion'
      ]
    }
  },
  { _id: false }
);

// Inscripcion anual de estudiante con sus asignaturas cursadas.
const esquemaInscripcion = new mongoose.Schema(
  {
    cLectivoId: { type: mongoose.Schema.Types.ObjectId, ref: 'CLectivo' },
    gradoPrincipal: Number,
    cursoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Curso' },
    cursoSnapshot: {
      nombre: String,
      grado: Number,
      division: String,
      orientacion: String,
      turno: String
    },
    tipoInscripcion: {
      type: String,
      enum: ['Regular', 'Mixta', 'Recursante'],
      default: 'Regular'
    },
    asignaturasInscritas: [esquemaAsignaturaInscrita],
    estadoInscripcion: {
      type: String,
      enum: ['Activo', 'Suspendido', 'Trasladado'],
      default: 'Activo'
    },
    fechaAlta: { type: Date, default: Date.now },
    fechaBaja: Date,
    observaciones: String,
    activo: { type: Boolean, default: true }
  },
  { _id: false }
);

// Documento principal de trayectoria escolar del estudiante.
const esquemaEstudiante = new mongoose.Schema(
  {
    personaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona', required: true },
    legajo: { type: String, required: true, unique: true },
    estado: {
      type: String,
      enum: ['Activo', 'Inactivo', 'Trasladado', 'Egresado'],
      default: 'Activo'
    },
    nee: { type: Boolean, default: false },
    observacionesNEE: String,
    apoderadoId: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Personal' }],
    escuelaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela', required: true },
    inscripciones: [esquemaInscripcion],
    historicoAsignaturas: [
      {
        cLectivoId: { type: mongoose.Schema.Types.ObjectId, ref: 'CLectivo' },
        grado: Number,
        asignaturas: [
          {
            asignaturaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asignatura' },
            nombre: String,
            aprobada: Boolean,
            notaFinal: Number,
            trayectoriaFinal: String,
            condicion: String
          }
        ]
      }
    ],
    historicoTraspasos: [
      {
        cambioDeCursoId: { type: mongoose.Schema.Types.ObjectId, ref: 'CambioDeCurso' },
        desde: {
          cursoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Curso' },
          escuelaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela' },
          nombre: String
        },
        hacia: {
          cursoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Curso' },
          escuelaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela' },
          nombre: String
        },
        fecha: Date,
        tipo: String
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Estudiante', esquemaEstudiante);
