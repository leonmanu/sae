const mongoose = require('mongoose');

// Representa solicitud y ejecucion de un traspaso de estudiante entre cursos.
const esquemaCambioDeCurso = new mongoose.Schema(
  {
    estudianteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Estudiante', required: true },
    cLectivoId: { type: mongoose.Schema.Types.ObjectId, ref: 'CLectivo', required: true },
    cursoOrigenId: { type: mongoose.Schema.Types.ObjectId, ref: 'Curso', required: true },
    escuelaOrigenId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela' },
    cursoDestinoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Curso', required: true },
    escuelaDestinoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela' },
    tipo: {
      type: String,
      enum: ['Interno', 'Externo', 'Orientacion'],
      required: true
    },
    razonCambio: {
      type: String,
      enum: ['Solicitud Padre', 'Bajo Rendimiento', 'Cambio Orientacion', 'Mudanza', 'Otro']
    },
    descripcion: String,
    estado: {
      type: String,
      enum: ['Solicitado', 'Aprobado', 'Rechazado', 'Completado', 'Revertido'],
      default: 'Solicitado'
    },
    fechaSolicitud: { type: Date, default: Date.now },
    fechaAprobacion: Date,
    fechaEfectiva: Date,
    aprobadoPor: [
      {
        personalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal' },
        rol: String,
        fecha: Date,
        comentario: String
      }
    ],
    asignaturasTransportadas: [
      {
        asignaturaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asignatura' },
        asignaturaDestinoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asignatura' },
        transportada: Boolean,
        razonNoTransporte: String
      }
    ],
    asignaturasNoCoincidentes: [
      {
        asignaturaOrigenId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asignatura' },
        nombre: String,
        razon: String
      }
    ],
    notas: String,
    archivoTraspaso: String,
    activo: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('CambioDeCurso', esquemaCambioDeCurso);
