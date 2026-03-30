const AuditLog = require('../model/AuditLog');

class AuditLogRepository {
  // Guarda un registro de auditoria para mantener trazabilidad de acciones criticas.
  async crear(datosAuditoria) {
    return AuditLog.create(datosAuditoria);
  }
}

module.exports = new AuditLogRepository();
