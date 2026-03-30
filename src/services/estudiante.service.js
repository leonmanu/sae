const estudianteRepo = require('../repositories/estudiante.repository');
const cursoRepo = require('../repositories/curso.repository');
const cursoAsignaturaRepo = require('../repositories/cursoAsignatura.repository');
const asignaturaRepo = require('../repositories/asignatura.repository');
const auditLogRepo = require('../repositories/auditLog.repository');
const HttpError = require('../utils/httpError');

class EstudianteService {
  // Genera inscripcion inicial con todas las asignaturas activas del curso seleccionado.
  crearInscripcionInicial = async (estudianteId, cursoId, cLectivoId) => {
    const curso = await cursoRepo.obtenerPorId(cursoId);
    if (!curso) throw new HttpError('Curso no existe', 404);

    const asignaturasDelCurso = await cursoAsignaturaRepo.obtenerPorCurso(cursoId);
    if (asignaturasDelCurso.length === 0) {
      throw new HttpError('El curso no tiene asignaturas activas', 400);
    }

    const asignaturasInscritas = asignaturasDelCurso.map((cursoAsignatura) => ({
      asignaturaId: cursoAsignatura.asignaturaId._id,
      cursoAsignaturaId: cursoAsignatura._id,
      asignaturaSnapshot: {
        nombre: cursoAsignatura.asignaturaId.nombre,
        codigo: cursoAsignatura.asignaturaId.codigo,
        orden: cursoAsignatura.asignaturaId.orden,
        esObligatoria: cursoAsignatura.asignaturaId.esObligatoria,
        grado: cursoAsignatura.asignaturaId.grado
      },
      cursoAsignaturaSnapshot: {
        horario: cursoAsignatura.horario,
        aula: cursoAsignatura.aula
      },
      gradoOriginal: cursoAsignatura.asignaturaId.grado,
      gradoCursado: cursoAsignatura.asignaturaId.grado,
      condicion: 'Alumno Regular',
      estado: 'Activo',
      aprobada: false,
      notaFinal: null,
      fechaInscripcion: new Date(),
      razonInscripcion: 'Inscripcion Inicial',
      intentosPrevios: []
    }));

    const estudiante = await estudianteRepo.obtenerPorId(estudianteId);
    if (!estudiante) throw new HttpError('Estudiante no existe', 404);

    const nuevaInscripcion = {
      cLectivoId,
      gradoPrincipal: curso.gradoDivisionId.grado,
      cursoId: curso._id,
      cursoSnapshot: {
        nombre: curso.nombre,
        grado: curso.gradoDivisionId.grado,
        division: curso.gradoDivisionId.division,
        orientacion: curso.orientacionId ? curso.orientacionId.nombre : null,
        turno: curso.turnoId ? curso.turnoId.nombre : null
      },
      asignaturasInscritas,
      tipoInscripcion: 'Regular',
      fechaAlta: new Date(),
      activo: true
    };

    estudiante.inscripciones.push(nuevaInscripcion);
    await estudianteRepo.guardar(estudiante);

    await auditLogRepo.crear({
      tipo: 'INSCRIPCION_INICIAL_CREADA',
      estudianteId,
      detalles: { cursoId, grado: curso.gradoDivisionId.grado, asignaturasCount: asignaturasInscritas.length }
    });

    return nuevaInscripcion;
  };

  // Genera nueva inscripcion anual incluyendo recursadas desaprobadas del ciclo previo.
  crearInscripcionNuevoCiclo = async (estudianteId, cLectivoNuevoId, gradoPrincipalNuevo) => {
    const estudiante = await estudianteRepo.obtenerPorId(estudianteId);
    if (!estudiante) throw new HttpError('Estudiante no existe', 404);
    if (!estudiante.inscripciones.length) {
      throw new HttpError('El estudiante no tiene inscripciones previas', 400);
    }

    const inscripcionAnterior = estudiante.inscripciones[estudiante.inscripciones.length - 1];
    const desaprobadas = inscripcionAnterior.asignaturasInscritas.filter((a) => !a.aprobada);
    const asignaturasNuevoGrado = await asignaturaRepo.obtenerPorGrado(gradoPrincipalNuevo, estudiante.escuelaId);

    if (!asignaturasNuevoGrado.length) {
      throw new HttpError('No hay asignaturas configuradas para el grado solicitado', 400);
    }

    const asignaturasInscritas = [];

    // Alta de materias del grado nuevo como cursada regular.
    asignaturasNuevoGrado.forEach((asig) => {
      asignaturasInscritas.push({
        asignaturaId: asig._id,
        asignaturaSnapshot: {
          nombre: asig.nombre,
          codigo: asig.codigo,
          grado: asig.grado,
          orden: asig.orden,
          esObligatoria: asig.esObligatoria
        },
        gradoOriginal: asig.grado,
        gradoCursado: Number(gradoPrincipalNuevo),
        condicion: 'Alumno Regular',
        estado: 'Activo',
        aprobada: false,
        notaFinal: null,
        fechaInscripcion: new Date(),
        razonInscripcion: `Inscripcion Inicial ${gradoPrincipalNuevo} Ano`,
        intentosPrevios: []
      });
    });

    // Las desaprobadas se reincorporan como libre con historial de intento previo.
    desaprobadas.forEach((desap) => {
      asignaturasInscritas.push({
        asignaturaId: desap.asignaturaId,
        asignaturaSnapshot: desap.asignaturaSnapshot,
        gradoOriginal: desap.asignaturaSnapshot.grado,
        gradoCursado: Number(gradoPrincipalNuevo),
        condicion: 'Alumno Libre',
        estado: 'Activo',
        aprobada: false,
        notaFinal: null,
        fechaInscripcion: new Date(),
        razonInscripcion: 'Recursa - Desaprobada Ciclo Anterior',
        intentosPrevios: [
          {
            cLectivoId: inscripcionAnterior.cLectivoId,
            notaFinal: desap.notaFinal,
            trayectoriaFinal: desap.trayectoriaFinal,
            aprobada: false,
            calificacionesCompletas: { notaFinal: desap.notaFinal }
          }
        ]
      });
    });

    let tipoInscripcion = 'Regular';
    if (desaprobadas.length > 0 && desaprobadas.length < asignaturasNuevoGrado.length) {
      tipoInscripcion = 'Mixta';
    } else if (desaprobadas.length >= asignaturasNuevoGrado.length && desaprobadas.length > 0) {
      tipoInscripcion = 'Recursante';
    }

    const cursoNuevo = await cursoRepo.obtenerCursoPorGradoYCiclo(
      gradoPrincipalNuevo,
      cLectivoNuevoId,
      estudiante.escuelaId
    );

    if (!cursoNuevo) {
      throw new HttpError('No existe curso para el grado y ciclo seleccionado', 400);
    }

    // Se arma la nueva inscripcion y se cierra la anterior.
    const nuevaInscripcion = {
      cLectivoId: cLectivoNuevoId,
      gradoPrincipal: Number(gradoPrincipalNuevo),
      cursoId: cursoNuevo._id,
      cursoSnapshot: {
        nombre: cursoNuevo.nombre,
        grado: cursoNuevo.gradoDivisionId.grado,
        division: cursoNuevo.gradoDivisionId.division,
        orientacion: cursoNuevo.orientacionId ? cursoNuevo.orientacionId.nombre : null,
        turno: cursoNuevo.turnoId ? cursoNuevo.turnoId.nombre : null
      },
      asignaturasInscritas: asignaturasInscritas.sort(
        (a, b) => (a.asignaturaSnapshot.orden || 0) - (b.asignaturaSnapshot.orden || 0)
      ),
      tipoInscripcion,
      fechaAlta: new Date(),
      activo: true
    };

    inscripcionAnterior.activo = false;
    inscripcionAnterior.fechaBaja = new Date();

    estudiante.inscripciones.push(nuevaInscripcion);
    estudiante.historicoAsignaturas.push({
      cLectivoId: inscripcionAnterior.cLectivoId,
      grado: inscripcionAnterior.gradoPrincipal,
      asignaturas: inscripcionAnterior.asignaturasInscritas.map((a) => ({
        asignaturaId: a.asignaturaId,
        nombre: a.asignaturaSnapshot.nombre,
        aprobada: a.aprobada,
        notaFinal: a.notaFinal,
        trayectoriaFinal: a.trayectoriaFinal,
        condicion: a.condicion
      }))
    });

    await estudianteRepo.guardar(estudiante);

    await auditLogRepo.crear({
      tipo: 'INSCRIPCION_NUEVO_CICLO_CREADA',
      estudianteId,
      detalles: {
        cLectivo: cLectivoNuevoId,
        grado: gradoPrincipalNuevo,
        tipoInscripcion,
        asignaturasNuevas: asignaturasNuevoGrado.length,
        asignaturasRecursadas: desaprobadas.length
      }
    });

    return nuevaInscripcion;
  };

  // Actualiza nota final y trayectoria de una asignatura dentro de la inscripcion activa.
  actualizarCalificacionEnInscripcion = async (estudianteId, asignaturaId, cLectivoId, notaFinal, trayectoriaFinal) => {
    const estudiante = await estudianteRepo.obtenerPorId(estudianteId);
    if (!estudiante) throw new HttpError('Estudiante no existe', 404);

    const inscripcion = estudiante.inscripciones.find(
      (i) => i.cLectivoId.toString() === cLectivoId.toString() && i.activo
    );

    if (!inscripcion) throw new HttpError('Inscripcion activa no encontrada', 404);

    const asignaturaInscrita = inscripcion.asignaturasInscritas.find(
      (a) => a.asignaturaId.toString() === asignaturaId.toString()
    );

    if (!asignaturaInscrita) {
      throw new HttpError('La asignatura no pertenece a la inscripcion activa', 400);
    }

    asignaturaInscrita.notaFinal = notaFinal;
    asignaturaInscrita.trayectoriaFinal = trayectoriaFinal;
    asignaturaInscrita.aprobada = Number(notaFinal) >= 6;

    await estudianteRepo.guardar(estudiante);

    return asignaturaInscrita;
  };
}

module.exports = new EstudianteService();
