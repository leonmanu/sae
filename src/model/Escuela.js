const mongoose = require('mongoose');

// Configuracion institucional principal de cada escuela.
const esquemaEscuela = new mongoose.Schema(
    {
        cue: { type: String, required: true, unique: true },
        clave: { type: String, unique: true, sparse: true },
        nombre: { type: String, required: true },
        modalidad: String,
        numero: String,
        partido: { type: String, default: 'La Matanza' },
        domicilio: String,
        telefono: String,
        email: String,
        directorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal' },
        tipoCalificacionActivoId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'TipoCalificacion'
        },
        tiposCalificacionesUsados: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'TipoCalificacion'
        }],
        activo: { type: Boolean, default: true }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Escuela', esquemaEscuela);