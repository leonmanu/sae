const mongoose = require('mongoose');

// Subdocumento de calificacion por periodo.
const esquemaCalificacionPeriodo = new mongoose.Schema(
  {
    periodoNumero: Number,
    nombrePeriodo: String,
    elementos: [
      {
        codigoElemento: String,
        valor: Number,
        peso: Number
      }
    ],
    trayectoria: String,
    fechaRegistro: Date,
    personalRegistroId: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal' }
  },
  { _id: false }
);

// Documento principal de calificaciones por estudiante, asignatura y ciclo.
const esquemaCalificacion = new mongoose.Schema(
  {
    estudianteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Estudiante', required: true },
    asignaturaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asignatura', required: true },
    cLectivoId: { type: mongoose.Schema.Types.ObjectId, ref: 'CLectivo', required: true },
    calificaciones: [esquemaCalificacionPeriodo],
    notaFinal: {
      valor: Number,
      trayectoriaFinal: String,
      aprobada: Boolean,
      fechaRegistro: Date
    }
  },
  { timestamps: true }
);

esquemaCalificacion.index({ estudianteId: 1, asignaturaId: 1, cLectivoId: 1 }, { unique: true });

module.exports = mongoose.model('Calificacion', esquemaCalificacion);
