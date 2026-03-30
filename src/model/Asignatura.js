const mongoose = require('mongoose');

// Modelo academico base de asignaturas por grado y escuela.
const esquemaAsignatura = new mongoose.Schema(
  {
    nombre: { type: String, required: true },
    codigo: { type: String, required: true, unique: true },
    grado: { type: Number, min: 1, max: 6, required: true },
    orientacionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Orientacion' },
    esObligatoria: { type: Boolean, default: true },
    orden: { type: Number, required: true },
    escuelaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela', required: true },
    activo: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Asignatura', esquemaAsignatura);
