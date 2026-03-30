const tipoCalificacionRepo = require('../repositories/tipoCalificacion.repository');
const escuelaRepo = require('../repositories/escuela.repository');
const cLectivoRepo = require('../repositories/cLectivo.repository');
const auditLogRepo = require('../repositories/auditLog.repository');
const HttpError = require('../utils/httpError');

class TipoCalificacionService {
  // Valida estructura minima y consistencia de pesos de cada periodo.
  validarPeriodos = (periodos) => {
    if (!Array.isArray(periodos) || periodos.length === 0) {
      throw new HttpError('Debe enviar al menos un periodo', 400);
    }

    periodos.forEach((periodo, idx) => {
      if (!periodo.nombre || !periodo.numero) {
        throw new HttpError(`Periodo ${idx + 1} incompleto`, 400);
      }

      if (!Array.isArray(periodo.elementosCalificacion) || periodo.elementosCalificacion.length === 0) {
        throw new HttpError(`Periodo ${periodo.nombre} sin elementos de calificacion`, 400);
      }

      const sumaPesos = periodo.elementosCalificacion.reduce(
        (sum, el) => sum + (Number(el.peso) || 0),
        0
      );

      if (sumaPesos > 0 && Math.abs(sumaPesos - 100) > 1) {
        throw new HttpError(
          `Periodo ${periodo.nombre}: los pesos deben sumar 100 (actual ${sumaPesos})`,
          400
        );
      }
    });
  };

  // Crea nueva configuracion de tipo de calificacion en version inicial.
  crearTipoCalificacion = async (datos) => {
    this.validarPeriodos(datos.periodos);

    const payload = {
      ...datos,
      versionNumero: 1,
      esActivo: false
    };

    const creado = await tipoCalificacionRepo.crear(payload);

    await auditLogRepo.crear({
      tipo: 'TIPO_CALIFICACION_CREADO',
      detalles: { tipoCalificacionId: creado._id, nombre: creado.nombre }
    });

    return creado;
  };

  // Activa un tipo de calificacion y sincroniza la escuela con ese tipo activo.
  activarTipoCalificacion = async (tipoCalificacionId, escuelaId) => {
    const tipoCalificacion = await tipoCalificacionRepo.activar(tipoCalificacionId, escuelaId);
    if (!tipoCalificacion) {
      throw new HttpError('Tipo de calificacion no encontrado', 404);
    }

    await escuelaRepo.actualizarTipoCalificacionActivo(escuelaId, tipoCalificacionId);

    await auditLogRepo.crear({
      tipo: 'TIPO_CALIFICACION_ACTIVADO',
      detalles: { tipoCalificacionId, escuelaId }
    });

    return tipoCalificacion;
  };

  // Resuelve estructura de carga para validar una calificacion dinamica por periodo.
  obtenerEstructuraParaCargar = async (cLectivoId, periodoNumero) => {
    const cLectivo = await cLectivoRepo.obtenerConTipoCalificacion(cLectivoId);
    if (!cLectivo || !cLectivo.tipoCalificacionId) {
      throw new HttpError('Ciclo lectivo sin configuracion de calificacion', 400);
    }

    const tipoCalificacion = cLectivo.tipoCalificacionId;
    const periodo = tipoCalificacion.periodos.find((p) => p.numero === Number(periodoNumero));
    if (!periodo) {
      throw new HttpError(`Periodo ${periodoNumero} no existe en esta configuracion`, 400);
    }

    return {
      periodoNombre: periodo.nombre,
      periodoTipo: periodo.tipo,
      elementos: periodo.elementosCalificacion,
      trayectoriaOpciones: periodo.trayectoriaOpciones || [],
      fechaCierre: periodo.fechaCierre,
      notaMinimaParaAprobar: tipoCalificacion.notaMinimaParaAprobar
    };
  };

  // Lista tipos de calificacion de una escuela.
  listarPorEscuela = async (escuelaId) => {
    return tipoCalificacionRepo.obtenerPorEscuela(escuelaId);
  };
}

module.exports = new TipoCalificacionService();
