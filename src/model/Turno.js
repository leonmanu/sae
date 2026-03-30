const mongoose = require('mongoose');

// Define turnos horarios habilitados por escuela.
const esquemaTurno = new mongoose.Schema(
  {
    nombre: {
      type: String,
      enum: ['Manana', 'Tarde', 'Vespertino', 'Noche', 'Alternado'],
      required: true
    },
    horarioInicio: String,
    horarioFin: String,
    escuelaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela', required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Turno', esquemaTurno);
