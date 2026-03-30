const mongoose = require('mongoose');

// Define una combinacion grado/division para una escuela.
const esquemaGradoDivision = new mongoose.Schema(
  {
    grado: { type: Number, min: 1, max: 6, required: true },
    division: { type: String, required: true },
    escuelaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela', required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('GradoDivision', esquemaGradoDivision);
