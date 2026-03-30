const mongoose = require('mongoose');

const { Schema } = mongoose;

const usuarioSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    googleId: { type: String, required: true },
    fotoUrl: { type: String, default: null },
    tipoUsuario: {
      type: String,
      enum: ['PERSONAL', 'INSTITUCION'],
      required: true
    },
    estado: {
      type: String,
      enum: ['CONFIGURACION_PENDIENTE', 'PENDIENTE_APROBACION', 'ACTIVO'],
      default: 'CONFIGURACION_PENDIENTE'
    },
    personaId: {
      type: Schema.Types.ObjectId,
      ref: 'Persona',
      default: null,
      validate: {
        validator(valor) {
          if (this.tipoUsuario !== 'PERSONAL') {
            return true;
          }

          return Boolean(valor);
        },
        message: 'personaId es obligatorio para usuarios de tipo PERSONAL'
      }
    },
    escuelaId: {
      type: Schema.Types.ObjectId,
      ref: 'Escuela',
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Usuario', usuarioSchema);