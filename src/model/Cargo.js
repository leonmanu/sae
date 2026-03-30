const mongoose = require('mongoose');

const cargoSchema = new mongoose.Schema(
  {
    personalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal', required: true },
    escuelaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela', required: true },
    nombreCargo: { type: String, required: true, trim: true },
    situacionRevista: { type: String, required: true, trim: true },
    estado: {
      type: String,
      enum: ['Pendiente', 'Activo', 'Rechazado'],
      default: 'Pendiente'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Cargo', cargoSchema);