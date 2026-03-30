const mongoose = require('mongoose');

// Orientaciones academicas disponibles por escuela.
const esquemaOrientacion = new mongoose.Schema(
  {
    nombre: { type: String, required: true },
    descripcion: String,
    gradoDesde: Number,
    escuelaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela', required: true },
    activo: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Orientacion', esquemaOrientacion);
