const mongoose = require('mongoose');

// Identidad civil compartida por perfiles de estudiante y personal.
const esquemaPersona = new mongoose.Schema(
  {
    apellido: { type: String, required: true, trim: true },
    nombre: { type: String, required: true, trim: true },
    dni: { type: String, unique: true, sparse: true, trim: true },
    cuil: { type: String, unique: true, sparse: true, trim: true },
    tipoDocumento: {
      type: String,
      enum: ['DNI', 'LC', 'LE', 'Pasaporte'],
      default: 'DNI'
    },
    fechaNacimiento: Date,
    genero: {
      type: String,
      enum: ['M', 'F', 'X', 'Prefiero no informar']
    },
    domicilio: String,
    localidad: String,
    codigoPostal: String,
    telefono: String,
    email: String,
    nacionalidad: String,
    tipoPersona: {
      type: String,
      enum: ['Estudiante', 'Personal'],
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Persona', esquemaPersona);
