const academicoService = require('../services/academico.service');

class AcademicoController {
  mostrarPanel = async (req, res) => {
    return res.render('pages/admin/academico/index', {
      titulo: 'Administracion academica'
    });
  };

  mostrarAsignaturas = async (req, res, next) => {
    try {
      const escuelaId = req.user.escuelaId;
      const [asignaturas, base] = await Promise.all([
        academicoService.listarAsignaturas(escuelaId),
        academicoService.obtenerDatosBase(escuelaId)
      ]);

      return res.render('pages/admin/academico/asignaturas/index', {
        titulo: 'Administrar asignaturas',
        asignaturas,
        orientaciones: base.orientaciones,
        formData: {},
        error: null
      });
    } catch (error) {
      return next(error);
    }
  };

  crearAsignatura = async (req, res, next) => {
    try {
      await academicoService.crearAsignatura(req.user.escuelaId, req.body);
      req.session.flash = { type: 'success', message: 'Asignatura creada correctamente.' };
      return res.redirect('/admin/academico/asignaturas');
    } catch (error) {
      if (error.name !== 'HttpError') {
        return next(error);
      }

      const [asignaturas, base] = await Promise.all([
        academicoService.listarAsignaturas(req.user.escuelaId),
        academicoService.obtenerDatosBase(req.user.escuelaId)
      ]);

      return res.status(error.statusCode).render('pages/admin/academico/asignaturas/index', {
        titulo: 'Administrar asignaturas',
        asignaturas,
        orientaciones: base.orientaciones,
        formData: req.body,
        error: error.message
      });
    }
  };

  mostrarCursos = async (req, res, next) => {
    try {
      const escuelaId = req.user.escuelaId;
      const [cursos, asignaturas, base] = await Promise.all([
        academicoService.listarCursos(escuelaId),
        academicoService.listarAsignaturas(escuelaId),
        academicoService.obtenerDatosBase(escuelaId)
      ]);

      return res.render('pages/admin/academico/cursos/index', {
        titulo: 'Administrar cursos',
        cursos,
        asignaturas,
        gradosDivisiones: base.gradosDivisiones,
        turnos: base.turnos,
        ciclosLectivos: base.ciclosLectivos,
        orientaciones: base.orientaciones,
        formData: {},
        error: null
      });
    } catch (error) {
      return next(error);
    }
  };

  crearCurso = async (req, res, next) => {
    try {
      await academicoService.crearCurso(req.user.escuelaId, req.body);
      req.session.flash = { type: 'success', message: 'Curso creado correctamente.' };
      return res.redirect('/admin/academico/cursos');
    } catch (error) {
      if (error.name !== 'HttpError') {
        return next(error);
      }

      const escuelaId = req.user.escuelaId;
      const [cursos, asignaturas, base] = await Promise.all([
        academicoService.listarCursos(escuelaId),
        academicoService.listarAsignaturas(escuelaId),
        academicoService.obtenerDatosBase(escuelaId)
      ]);

      return res.status(error.statusCode).render('pages/admin/academico/cursos/index', {
        titulo: 'Administrar cursos',
        cursos,
        asignaturas,
        gradosDivisiones: base.gradosDivisiones,
        turnos: base.turnos,
        ciclosLectivos: base.ciclosLectivos,
        orientaciones: base.orientaciones,
        formData: req.body,
        error: error.message
      });
    }
  };

  mostrarEstudiantes = async (req, res, next) => {
    try {
      const escuelaId = req.user.escuelaId;
      const [estudiantes, cursos, base] = await Promise.all([
        academicoService.listarEstudiantes(escuelaId),
        academicoService.listarCursos(escuelaId),
        academicoService.obtenerDatosBase(escuelaId)
      ]);

      return res.render('pages/admin/academico/estudiantes/index', {
        titulo: 'Administrar estudiantes',
        estudiantes,
        cursos,
        ciclosLectivos: base.ciclosLectivos,
        formData: {},
        error: null
      });
    } catch (error) {
      return next(error);
    }
  };

  crearEstudiante = async (req, res, next) => {
    try {
      await academicoService.crearEstudiante(req.user.escuelaId, req.body);
      req.session.flash = { type: 'success', message: 'Estudiante creado correctamente.' };
      return res.redirect('/admin/academico/estudiantes');
    } catch (error) {
      if (error.name !== 'HttpError') {
        return next(error);
      }

      const escuelaId = req.user.escuelaId;
      const [estudiantes, cursos, base] = await Promise.all([
        academicoService.listarEstudiantes(escuelaId),
        academicoService.listarCursos(escuelaId),
        academicoService.obtenerDatosBase(escuelaId)
      ]);

      return res.status(error.statusCode).render('pages/admin/academico/estudiantes/index', {
        titulo: 'Administrar estudiantes',
        estudiantes,
        cursos,
        ciclosLectivos: base.ciclosLectivos,
        formData: req.body,
        error: error.message
      });
    }
  };

  inscribirEstudiante = async (req, res, next) => {
    try {
      await academicoService.inscribirEstudiante(req.body);
      req.session.flash = { type: 'success', message: 'Inscripcion creada correctamente.' };
      return res.redirect('/admin/academico/estudiantes');
    } catch (error) {
      if (error.name !== 'HttpError') {
        return next(error);
      }

      const escuelaId = req.user.escuelaId;
      const [estudiantes, cursos, base] = await Promise.all([
        academicoService.listarEstudiantes(escuelaId),
        academicoService.listarCursos(escuelaId),
        academicoService.obtenerDatosBase(escuelaId)
      ]);

      return res.status(error.statusCode).render('pages/admin/academico/estudiantes/index', {
        titulo: 'Administrar estudiantes',
        estudiantes,
        cursos,
        ciclosLectivos: base.ciclosLectivos,
        formData: req.body,
        error: error.message
      });
    }
  };

  mostrarCalificaciones = async (req, res, next) => {
    try {
      const estudiantes = await academicoService.listarCalificaciones(req.user.escuelaId);
      return res.render('pages/admin/academico/calificaciones/index', {
        titulo: 'Administrar calificaciones',
        estudiantes,
        formData: {},
        error: null
      });
    } catch (error) {
      return next(error);
    }
  };

  cargarNotaFinal = async (req, res, next) => {
    try {
      await academicoService.cargarNotaFinal(req.body);
      req.session.flash = { type: 'success', message: 'Nota final cargada correctamente.' };
      return res.redirect('/admin/academico/calificaciones');
    } catch (error) {
      if (error.name !== 'HttpError') {
        return next(error);
      }

      const estudiantes = await academicoService.listarCalificaciones(req.user.escuelaId);
      return res.status(error.statusCode).render('pages/admin/academico/calificaciones/index', {
        titulo: 'Administrar calificaciones',
        estudiantes,
        formData: req.body,
        error: error.message
      });
    }
  };
}

module.exports = new AcademicoController();
