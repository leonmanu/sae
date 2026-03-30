const mongoose = require('mongoose');

// Vincula asignaturas a un curso con datos operativos como aula y horario.
const esquemaCursoAsignatura = new mongoose.Schema(
  {
    cursoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Curso', required: true },
    asignaturaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Asignatura',
      required: true
    },
    docentes: [
      {
        personalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal' },
        rol: String
      }
    ],
    horario: String,
    aula: String,
    orden: Number,
    activo: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('CursoAsignatura', esquemaCursoAsignatura);
