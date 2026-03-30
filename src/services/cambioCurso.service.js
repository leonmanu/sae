const cambioDeCursoRepo = require('../repositories/cambioDeCurso.repository');
const estudianteRepo = require('../repositories/estudiante.repository');
const cursoRepo = require('../repositories/curso.repository');
const cursoAsignaturaRepo = require('../repositories/cursoAsignatura.repository');
const auditLogRepo = require('../repositories/auditLog.repository');
const HttpError = require('../utils/httpError');

class CambioCursoService {
  // Ejecuta el cambio de curso trasladando estado academico y recalculando inscripcion activa.
  ejecutarCambioDeCurso = async (cambioDeCursoId) => {
    const cambio = await cambioDeCursoRepo.obtenerPorId(cambioDeCursoId);
    if (!cambio) throw new HttpError('Cambio de curso no encontrado', 404);

    const estudiante = await estudianteRepo.obtenerPorId(cambio.estudianteId);
    if (!estudiante) throw new HttpError('Estudiante no encontrado', 404);

    const inscripcionOrigen = estudiante.inscripciones.find(
      (i) => i.cursoId.toString() === cambio.cursoOrigenId.toString() && i.activo
    );

    if (!inscripcionOrigen) {
      throw new HttpError('No existe una inscripcion activa en el curso origen', 400);
    }

    // Se comparan asignaturas de origen y destino para identificar cuales se transportan y cuales se crean.
    const asignaturasOrigen = await cursoAsignaturaRepo.obtenerPorCurso(cambio.cursoOrigenId);
    const asignaturasDestino = await cursoAsignaturaRepo.obtenerPorCurso(cambio.cursoDestinoId);

    const origenIds = new Set(asignaturasOrigen.map((a) => a.asignaturaId._id.toString()));
    const asignaturasComunes = asignaturasDestino.filter((ca) =>
      origenIds.has(ca.asignaturaId._id.toString())
    );
    const asignaturasNuevas = asignaturasDestino.filter(
      (ca) => !origenIds.has(ca.asignaturaId._id.toString())
    );

    const asignaturasInscritas = [];

    // Las materias comunes preservan condicion y resultados previos del estudiante.
    asignaturasComunes.forEach((caDestino) => {
      const asigOrigen = inscripcionOrigen.asignaturasInscritas.find(
        (a) => a.asignaturaId.toString() === caDestino.asignaturaId._id.toString()
      );

      if (!asigOrigen) return;

      asignaturasInscritas.push({
        asignaturaId: caDestino.asignaturaId._id,
        asignaturaSnapshot: {
          nombre: caDestino.asignaturaId.nombre,
          codigo: caDestino.asignaturaId.codigo,
          grado: caDestino.asignaturaId.grado,
          orden: caDestino.asignaturaId.orden
        },
        cursoAsignaturaId: caDestino._id,
        cursoAsignaturaSnapshot: {
          horario: caDestino.horario,
          aula: caDestino.aula
        },
        gradoOriginal: caDestino.asignaturaId.grado,
        gradoCursado: inscripcionOrigen.gradoPrincipal,
        condicion: asigOrigen.condicion,
        estado: asigOrigen.estado,
        aprobada: asigOrigen.aprobada,
        notaFinal: asigOrigen.notaFinal,
        trayectoriaFinal: asigOrigen.trayectoriaFinal,
        fechaInscripcion: new Date(),
        razonInscripcion: 'Cambio Curso',
        intentosPrevios: asigOrigen.intentosPrevios
      });
    });

    // Las materias nuevas se incorporan en estado regular y sin nota final.
    asignaturasNuevas.forEach((caDestino) => {
      asignaturasInscritas.push({
        asignaturaId: caDestino.asignaturaId._id,
        asignaturaSnapshot: {
          nombre: caDestino.asignaturaId.nombre,
          codigo: caDestino.asignaturaId.codigo,
          grado: caDestino.asignaturaId.grado,
          orden: caDestino.asignaturaId.orden
        },
        cursoAsignaturaId: caDestino._id,
        cursoAsignaturaSnapshot: {
          horario: caDestino.horario,
          aula: caDestino.aula
        },
        gradoOriginal: caDestino.asignaturaId.grado,
        gradoCursado: caDestino.asignaturaId.grado,
        condicion: 'Alumno Regular',
        estado: 'Activo',
        aprobada: false,
        notaFinal: null,
        fechaInscripcion: new Date(),
        razonInscripcion: 'Cambio Curso - Asignatura Nueva',
        intentosPrevios: []
      });
    });

    const cursoDestino = await cursoRepo.obtenerPorId(cambio.cursoDestinoId);
    if (!cursoDestino) throw new HttpError('Curso destino no encontrado', 404);

    // Se construye la nueva inscripcion activa y se marca la anterior como inactiva.
    const nuevaInscripcion = {
      cLectivoId: cambio.cLectivoId,
      gradoPrincipal: cursoDestino.gradoDivisionId.grado,
      cursoId: cursoDestino._id,
      cursoSnapshot: {
        nombre: cursoDestino.nombre,
        grado: cursoDestino.gradoDivisionId.grado,
        division: cursoDestino.gradoDivisionId.division,
        orientacion: cursoDestino.orientacionId ? cursoDestino.orientacionId.nombre : null,
        turno: cursoDestino.turnoId ? cursoDestino.turnoId.nombre : null
      },
      asignaturasInscritas: asignaturasInscritas.sort(
        (a, b) => (a.asignaturaSnapshot.orden || 0) - (b.asignaturaSnapshot.orden || 0)
      ),
      tipoInscripcion: 'Regular',
      fechaAlta: new Date(),
      activo: true
    };

    inscripcionOrigen.activo = false;
    inscripcionOrigen.fechaBaja = new Date();

    estudiante.inscripciones.push(nuevaInscripcion);
    estudiante.historicoTraspasos.push({
      cambioDeCursoId: cambio._id,
      desde: {
        cursoId: cambio.cursoOrigenId,
        escuelaId: cambio.escuelaOrigenId
      },
      hacia: {
        cursoId: cambio.cursoDestinoId,
        escuelaId: cambio.escuelaDestinoId
      },
      fecha: new Date(),
      tipo: cambio.tipo
    });

    await estudianteRepo.guardar(estudiante);

    cambio.estado = 'Completado';
    cambio.fechaEfectiva = new Date();
    await cambioDeCursoRepo.guardar(cambio);

    // Registro de auditoria para trazabilidad de impacto academico.
    await auditLogRepo.crear({
      tipo: 'CAMBIO_CURSO_EJECUTADO',
      estudianteId: cambio.estudianteId,
      detalles: {
        asignaturasComunes: asignaturasComunes.length,
        asignaturasNuevas: asignaturasNuevas.length
      }
    });

    return nuevaInscripcion;
  };
}

module.exports = new CambioCursoService();
