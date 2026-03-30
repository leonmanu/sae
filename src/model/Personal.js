const mongoose = require('mongoose');

// Datos laborales y de acceso del personal de la institucion.
const esquemaPersonal = new mongoose.Schema(
  {
    personaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Persona' },
    idGoogleUsuario: { type: String, unique: true, sparse: true },
    email: { type: String, required: true, unique: true },
    cuil: String,
    tipoPersonal: {
      type: String,
      enum: ['Docente', 'NoDocente', 'Institucion'],
      required: true
    },
    estado: {
      type: String,
      enum: ['Activo', 'Pendiente', 'Inactivo', 'Licencia', 'Rechazado'],
      default: 'Activo'
    },
    telefonoContacto: String,
    fotoUrl: String
  },
  { timestamps: true }
);

module.exports = mongoose.model('Personal', esquemaPersonal);
