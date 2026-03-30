const servicioTipoCalificacion = require('./tipoCalificacion.service');
const repoCalificacion = require('../repositories/calificacion.repository');
const servicioEstudiante = require('./estudiante.service');
const repoAuditoria = require('../repositories/auditLog.repository');
const ErrorHttp = require('../utils/httpError');

class CalificacionService {
  // Esta funcion concentra el caso de uso completo: valida los datos recibidos,
  // guarda la calificacion del periodo, aplica reglas de nota final y registra auditoria.
  guardarCalificacionDinamica = async (datosCalificacion) => {
    const {
      estudianteId,
      asignaturaId,
      cLectivoId,
      periodoNumero,
      elementos,
      trayectoria,
      personalRegistroId
    } = datosCalificacion;

    if (!asignaturaId) {
      throw new ErrorHttp('Debe enviar asignaturaId', 400);
    }

    // Primero obtenemos la estructura oficial del periodo para validar con una unica fuente de verdad.
    const estructuraPeriodo = await servicioTipoCalificacion.obtenerEstructuraParaCargar(
      cLectivoId,
      periodoNumero
    );

    this.validarElementosContraEstructura(estructuraPeriodo, elementos);
    this.validarTrayectoriaContraEstructura(estructuraPeriodo, trayectoria);

    // Se guarda (o crea si no existe) la calificacion del periodo en el documento del estudiante/asignatura/ciclo.
    const filtroCalificacion = { estudianteId, asignaturaId, cLectivoId };
    const actualizacionCalificacion = {
      $push: {
        calificaciones: {
          periodoNumero,
          nombrePeriodo: estructuraPeriodo.periodoNombre,
          elementos,
          trayectoria,
          fechaRegistro: new Date(),
          personalRegistroId
        }
      }
    };
    const calificacionActualizada = await repoCalificacion.agregarCalificacionDePeriodo(
      filtroCalificacion,
      actualizacionCalificacion
    );

    // Cuando el periodo corresponde a nota final, se actualiza el resumen final y la inscripcion del estudiante.
    if (estructuraPeriodo.periodoTipo === 'NotaFinal') {
      await this.procesarNotaFinal({
        estructuraPeriodo,
        elementos,
        trayectoria,
        calificacionId: calificacionActualizada._id,
        estudianteId,
        asignaturaId,
        cLectivoId
      });
    }

    // La auditoria deja trazabilidad para revisar quien cargo que dato y en que contexto.
    await repoAuditoria.crear({
      tipo: 'CALIFICACION_CARGADA',
      estudianteId,
      asignaturaId,
      detalles: { cLectivoId, periodoNumero }
    });

    return calificacionActualizada;
  };

  // Esta validacion mantiene el contrato de datos: cada elemento obligatorio debe existir
  // y cada valor informado debe cumplir el rango definido para ese tipo de periodo.
  validarElementosContraEstructura = (estructuraPeriodo, elementosEnviados) => {
    const listaElementos = Array.isArray(elementosEnviados) ? elementosEnviados : [];

    for (const elementoConfigurado of estructuraPeriodo.elementos) {
      const elementoEncontrado = listaElementos.find((elemento) => {
        return elemento.codigoElemento === elementoConfigurado.codigo;
      });

      if (elementoConfigurado.esObligatorio && !elementoEncontrado) {
        throw new ErrorHttp(`Elemento ${elementoConfigurado.codigo} es obligatorio`, 400);
      }

      if (elementoEncontrado) {
        const valorElemento = Number(elementoEncontrado.valor);
        const minimo = elementoConfigurado.rango.minimo;
        const maximo = elementoConfigurado.rango.maximo;

        if (valorElemento < minimo || valorElemento > maximo) {
          throw new ErrorHttp(
            `${elementoConfigurado.codigo} debe estar entre ${minimo} y ${maximo}`,
            400
          );
        }
      }
    }
  };

  // La trayectoria se valida por separado para que el mensaje de error sea claro
  // y el flujo de lectura sea sencillo para mantenimiento futuro.
  validarTrayectoriaContraEstructura = (estructuraPeriodo, trayectoria) => {
    const trayectoriaPermitida = estructuraPeriodo.trayectoriaOpciones.includes(trayectoria);

    if (!trayectoriaPermitida) {
      throw new ErrorHttp(`Trayectoria "${trayectoria}" no valida para este periodo`, 400);
    }
  };

  // Este bloque encapsula la regla de negocio de cierre: extraer la nota NOTA,
  // persistir la nota final y sincronizar ese resultado en la inscripcion academica.
  procesarNotaFinal = async ({
    estructuraPeriodo,
    elementos,
    trayectoria,
    calificacionId,
    estudianteId,
    asignaturaId,
    cLectivoId
  }) => {
    const elementoNota = (Array.isArray(elementos) ? elementos : []).find((elemento) => {
      return elemento.codigoElemento === 'NOTA';
    });
    const valorNotaFinal = Number(elementoNota && elementoNota.valor);

    if (Number.isNaN(valorNotaFinal)) {
      throw new ErrorHttp('Para periodo NotaFinal debe enviar elemento NOTA', 400);
    }

    await repoCalificacion.actualizarNotaFinalPorId(calificacionId, {
      notaFinal: {
        valor: valorNotaFinal,
        trayectoriaFinal: trayectoria,
        aprobada: valorNotaFinal >= estructuraPeriodo.notaMinimaParaAprobar,
        fechaRegistro: new Date()
      }
    });

    await servicioEstudiante.actualizarCalificacionEnInscripcion(
      estudianteId,
      asignaturaId,
      cLectivoId,
      valorNotaFinal,
      trayectoria
    );
  };

  registrarNotaFinalDirecta = async ({ estudianteId, asignaturaId, cLectivoId, notaFinal, trayectoria }) => {
    const valorNotaFinal = Number(notaFinal);
    if (Number.isNaN(valorNotaFinal) || valorNotaFinal < 1 || valorNotaFinal > 10) {
      throw new ErrorHttp('La nota final debe estar entre 1 y 10', 400);
    }

    const resultado = await repoCalificacion.agregarCalificacionDePeriodo(
      { estudianteId, asignaturaId, cLectivoId },
      {
        $set: {
          notaFinal: {
            valor: valorNotaFinal,
            trayectoriaFinal: trayectoria,
            aprobada: valorNotaFinal >= 6,
            fechaRegistro: new Date()
          }
        }
      }
    );

    await servicioEstudiante.actualizarCalificacionEnInscripcion(
      estudianteId,
      asignaturaId,
      cLectivoId,
      valorNotaFinal,
      trayectoria
    );

    return resultado;
  };
}

module.exports = new CalificacionService();
