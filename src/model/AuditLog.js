const mongoose = require('mongoose');

// Guarda eventos de auditoria para trazabilidad funcional y tecnica.
const esquemaAuditoria = new mongoose.Schema(
  {
    tipo: { type: String, required: true },
    usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Personal' },
    estudianteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Estudiante' },
    asignaturaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asignatura' },
    detalles: mongoose.Schema.Types.Mixed,
    timestamp: { type: Date, default: Date.now },
    ipOrigen: String,
    userAgent: String
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditLog', esquemaAuditoria);
