const Persona = require('../model/Persona');
const Estudiante = require('../model/Estudiante');
const Curso = require('../model/Curso');
const Asignatura = require('../model/Asignatura');
const CursoAsignatura = require('../model/CursoAsignatura');
const GradoDivision = require('../model/GradoDivision');
const Turno = require('../model/Turno');
const CLectivo = require('../model/CLectivo');
const Orientacion = require('../model/Orientacion');
const estudianteService = require('./estudiante.service');
const calificacionService = require('./calificacion.service');
const HttpError = require('../utils/httpError');

class AcademicoService {
  texto = (valor) => {
    return String(valor || '').trim();
  };

  obtenerDatosBase = async (escuelaId) => {
    const [gradosDivisiones, turnos, ciclosLectivos, orientaciones] = await Promise.all([
      GradoDivision.find({ escuelaId }).sort({ grado: 1, division: 1 }).exec(),
      Turno.find({ escuelaId }).sort({ nombre: 1 }).exec(),
      CLectivo.find({ escuelaId, activo: true }).sort({ anio: -1 }).exec(),
      Orientacion.find({ escuelaId, activo: true }).sort({ nombre: 1 }).exec()
    ]);

    return { gradosDivisiones, turnos, ciclosLectivos, orientaciones };
  };

  listarAsignaturas = async (escuelaId) => {
    return Asignatura.find({ escuelaId }).sort({ grado: 1, orden: 1, nombre: 1 }).exec();
  };

  crearAsignatura = async (escuelaId, datos) => {
    const nombre = this.texto(datos.nombre);
    const codigo = this.texto(datos.codigo);
    const grado = Number(datos.grado);
    const orden = Number(datos.orden);

    if (!nombre || !codigo || !grado || !orden) {
      throw new HttpError('Nombre, codigo, grado y orden son obligatorios', 400);
    }

    if (await Asignatura.findOne({ codigo }).exec()) {
      throw new HttpError('Ya existe una asignatura con ese codigo', 409);
    }

    return Asignatura.create({
      nombre,
      codigo,
      grado,
      orden,
      escuelaId,
      esObligatoria: datos.esObligatoria === 'on',
      orientacionId: datos.orientacionId || undefined,
      activo: true
    });
  };

  listarCursos = async (escuelaId) => {
    return Curso.find({ escuelaId })
      .populate('gradoDivisionId')
      .populate('turnoId')
      .populate('cLectivoId')
      .populate('orientacionId')
      .sort({ createdAt: -1 })
      .exec();
  };

  crearCurso = async (escuelaId, datos) => {
    const nombre = this.texto(datos.nombre);
    const gradoDivisionId = this.texto(datos.gradoDivisionId);
    const turnoId = this.texto(datos.turnoId);
    const cLectivoId = this.texto(datos.cLectivoId);
    const capacidad = Number(datos.capacidad || 30);
    const asignaturasIds = Array.isArray(datos.asignaturasIds)
      ? datos.asignaturasIds
      : datos.asignaturasIds
        ? [datos.asignaturasIds]
        : [];

    if (!nombre || !gradoDivisionId || !turnoId || !cLectivoId) {
      throw new HttpError('Nombre, grado/division, turno y ciclo lectivo son obligatorios', 400);
    }

    const curso = await Curso.create({
      nombre,
      escuelaId,
      gradoDivisionId,
      turnoId,
      cLectivoId,
      orientacionId: datos.orientacionId || undefined,
      capacidad,
      activo: true
    });

    for (const asignaturaId of asignaturasIds) {
      await CursoAsignatura.create({
        cursoId: curso._id,
        asignaturaId,
        horario: null,
        aula: null,
        activo: true
      });
    }

    return curso;
  };

  listarEstudiantes = async (escuelaId) => {
    return Estudiante.find({ escuelaId })
      .populate('personaId')
      .populate('inscripciones.cursoId')
      .sort({ createdAt: -1 })
      .exec();
  };

  crearEstudiante = async (escuelaId, datos) => {
    const nombre = this.texto(datos.nombre);
    const apellido = this.texto(datos.apellido);
    const dni = this.texto(datos.dni);
    const legajo = this.texto(datos.legajo);

    if (!nombre || !apellido || !dni || !legajo) {
      throw new HttpError('Nombre, apellido, DNI y legajo son obligatorios', 400);
    }

    if (await Estudiante.findOne({ legajo }).exec()) {
      throw new HttpError('Ya existe un estudiante con ese legajo', 409);
    }

    if (await Persona.findOne({ dni }).exec()) {
      throw new HttpError('Ya existe una persona con ese DNI', 409);
    }

    const persona = await Persona.create({
      nombre,
      apellido,
      dni,
      tipoPersona: 'Estudiante'
    });

    try {
      return await Estudiante.create({
        personaId: persona._id,
        legajo,
        estado: 'Activo',
        escuelaId,
        inscripciones: []
      });
    } catch (error) {
      await Persona.findByIdAndDelete(persona._id).exec();
      throw error;
    }
  };

  inscribirEstudiante = async (datos) => {
    const estudianteId = this.texto(datos.estudianteId);
    const cursoId = this.texto(datos.cursoId);
    const cLectivoId = this.texto(datos.cLectivoId);

    if (!estudianteId || !cursoId || !cLectivoId) {
      throw new HttpError('Estudiante, curso y ciclo lectivo son obligatorios', 400);
    }

    return estudianteService.crearInscripcionInicial(estudianteId, cursoId, cLectivoId);
  };

  listarCalificaciones = async (escuelaId) => {
    return Estudiante.find({ escuelaId, 'inscripciones.0': { $exists: true } })
      .populate('personaId')
      .exec();
  };

  cargarNotaFinal = async (datos) => {
    const estudianteId = this.texto(datos.estudianteId);
    const asignaturaId = this.texto(datos.asignaturaId);
    const cLectivoId = this.texto(datos.cLectivoId);
    const trayectoria = this.texto(datos.trayectoria) || 'TEA';
    const notaFinal = Number(datos.notaFinal);

    if (!estudianteId || !asignaturaId || !cLectivoId || Number.isNaN(notaFinal)) {
      throw new HttpError('Debe completar estudiante, asignatura, ciclo y nota final', 400);
    }

    return calificacionService.registrarNotaFinalDirecta({
      estudianteId,
      asignaturaId,
      cLectivoId,
      notaFinal,
      trayectoria
    });
  };
}

module.exports = new AcademicoService();
