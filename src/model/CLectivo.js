const mongoose = require('mongoose');

// Modelo de ciclo lectivo anual de una escuela.
const esquemaCLectivo = new mongoose.Schema(
  {
    anio: { type: Number, required: true },
    tipoCalificacionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TipoCalificacion',
      required: true
    },
    fechaInicio: Date,
    fechaFin: Date,
    activo: { type: Boolean, default: true },
    escuelaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela', required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('CLectivo', esquemaCLectivo);
