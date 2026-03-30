const mongoose = require('mongoose');

// Define un curso por ciclo lectivo, turno y division.
const esquemaCurso = new mongoose.Schema(
    {
        nombre: { type: String, required: true },
        escuelaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Escuela', required: true },
        gradoDivisionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'GradoDivision',
            required: true
        },
        orientacionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Orientacion' },
        turnoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Turno', required: true },
        cLectivoId: { type: mongoose.Schema.Types.ObjectId, ref: 'CLectivo', required: true },
        preceptorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal' },
        capacidad: { type: Number, default: 30 },
        activo: { type: Boolean, default: true }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Curso', esquemaCurso);