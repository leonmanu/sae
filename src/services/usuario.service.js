const usuarioRepo = require('../repositories/usuario.repository');
const personaRepo = require('../repositories/persona.repository');
const HttpError = require('../utils/httpError');

class UsuarioService {
  normalizarEmail = (email) => {
    return String(email || '').trim().toLowerCase();
  };

  obtenerFoto = (perfilGoogle) => {
    return perfilGoogle.photos?.[0]?.value || null;
  };

  obtenerNombreCuenta = (perfilGoogle) => {
    return String(perfilGoogle.displayName || perfilGoogle._json?.name || '').trim();
  };

  esCuentaInstitucional = (perfilGoogle) => {
    const nombreCuenta = this.obtenerNombreCuenta(perfilGoogle).toLowerCase();
    return /(secundaria|ees|escuela|tecnica)/.test(nombreCuenta);
  };

  construirSesionTemporal = (perfilGoogle, tipoUsuario) => {
    const email = this.normalizarEmail(perfilGoogle.emails?.[0]?.value);
    const displayName = this.obtenerNombreCuenta(perfilGoogle);

    return {
      email,
      googleId: perfilGoogle.id,
      tipoUsuario,
      tipoPersonal: tipoUsuario === 'INSTITUCION' ? 'Institucion' : 'Docente',
      roles: tipoUsuario === 'INSTITUCION' ? ['Institucion'] : ['Personal'],
      estado: 'CONFIGURACION_PENDIENTE',
      personaId: null,
      escuelaId: null,
      picture: this.obtenerFoto(perfilGoogle),
      given_name: perfilGoogle?.name?.givenName || displayName || email,
      family_name: perfilGoogle?.name?.familyName || '',
      display_name: displayName,
      needsRegistration: tipoUsuario === 'PERSONAL',
      needsSchoolRegistration: tipoUsuario === 'INSTITUCION'
    };
  };

  resolverLoginGoogle = async (perfilGoogle) => {
    const email = this.normalizarEmail(perfilGoogle.emails?.[0]?.value);

    if (!email) {
      throw new HttpError('No se pudo obtener el email de Google', 400);
    }

    if (!email.endsWith('@abc.gob.ar')) {
      throw new HttpError('Acceso denegado. Se requiere cuenta @abc.gob.ar', 403);
    }

    //Revisa en el usuarioRepo si ese email ya existe en tu base de datos.
    let usuario = await usuarioRepo.obtenerPorEmail(email);
    if (!usuario) {
      usuario = await usuarioRepo.obtenerPorGoogleId(perfilGoogle.id);
    }

    if (!usuario) {
      const tipoUsuario = this.esCuentaInstitucional(perfilGoogle) ? 'INSTITUCION' : 'PERSONAL';

      return {
        exito: true,
        usuario: this.construirSesionTemporal(perfilGoogle, tipoUsuario)
      };
    } else {
      const cambios = {};

      if (usuario.googleId !== perfilGoogle.id) {
        cambios.googleId = perfilGoogle.id;
      }

      const foto = this.obtenerFoto(perfilGoogle);
      if (foto && usuario.fotoUrl !== foto) {
        cambios.fotoUrl = foto;
      }

      if (
        usuario.tipoUsuario === 'INSTITUCION' &&
        !usuario.escuelaId &&
        usuario.estado !== 'CONFIGURACION_PENDIENTE'
      ) {
        cambios.estado = 'CONFIGURACION_PENDIENTE';
      }

      if (Object.keys(cambios).length > 0) {
        usuario = await usuarioRepo.actualizarPorId(usuario._id, cambios);
      }
    }

    return {
      exito: true,
      usuario: this.construirSesion(usuario, perfilGoogle)
    };
  };

  obtenerPorId = async (usuarioId) => {
    return usuarioRepo.obtenerPorId(usuarioId);
  };

  finalizarAltaDocente = async (usuarioSesion, datosFormulario) => {
    if (!usuarioSesion?.needsRegistration || usuarioSesion?.tipoUsuario !== 'PERSONAL') {
      throw new HttpError('La sesion no corresponde a un alta pendiente de docente', 400);
    }

    const email = this.normalizarEmail(usuarioSesion.email);
    const googleId = String(usuarioSesion.googleId || '').trim();
    const nombre = String(datosFormulario.nombre || '').trim();
    const apellido = String(datosFormulario.apellido || '').trim();
    const cuil = String(datosFormulario.cuil || '').trim();
    const dni = String(datosFormulario.dni || '').trim();
    const fechaNacimiento = datosFormulario.fechaNacimiento
      ? new Date(datosFormulario.fechaNacimiento)
      : null;

    if (!email || !googleId) {
      throw new HttpError('Faltan datos de autenticacion para completar el alta', 400);
    }

    if (!nombre || !apellido) {
      throw new HttpError('Nombre y apellido son obligatorios', 400);
    }

    if (!cuil && !dni) {
      throw new HttpError('Debe informar CUIL o DNI para completar el alta', 400);
    }

    if (fechaNacimiento && Number.isNaN(fechaNacimiento.getTime())) {
      throw new HttpError('Fecha de nacimiento invalida', 400);
    }

    if (await usuarioRepo.obtenerPorEmail(email)) {
      throw new HttpError('Ya existe un usuario registrado con ese email', 409);
    }

    if (await usuarioRepo.obtenerPorGoogleId(googleId)) {
      throw new HttpError('Ya existe un usuario registrado con ese Google ID', 409);
    }

    if (cuil && (await personaRepo.obtenerPorCuil(cuil))) {
      throw new HttpError('Ya existe una persona registrada con ese CUIL', 409);
    }

    if (dni && (await personaRepo.obtenerPorDni(dni))) {
      throw new HttpError('Ya existe una persona registrada con ese DNI', 409);
    }

    const persona = await personaRepo.crear({
      nombre,
      apellido,
      cuil: cuil || undefined,
      dni: dni || undefined,
      fechaNacimiento: fechaNacimiento || undefined,
      email,
      tipoPersona: 'Personal'
    });

    try {
      return await usuarioRepo.crear({
        email,
        googleId,
        fotoUrl: usuarioSesion.picture || null,
        tipoUsuario: 'PERSONAL',
        estado: 'PENDIENTE_APROBACION',
        personaId: persona._id,
        escuelaId: null
      });
    } catch (error) {
      await personaRepo.eliminarPorId(persona._id);
      throw error;
    }
  };

  construirSesion = (usuario, perfilGoogle = null) => {
    const needsRegistration = usuario.tipoUsuario === 'PERSONAL' && !usuario.personaId;
    const emailLocalPart = String(usuario.email || '').split('@')[0] || 'Usuario';
    const displayName = perfilGoogle?.displayName || perfilGoogle?._json?.name || null;
    const givenName = perfilGoogle?.name?.givenName || displayName || emailLocalPart;
    const familyName = perfilGoogle?.name?.familyName || '';

    return {
      _id: usuario._id,
      email: usuario.email,
      googleId: usuario.googleId,
      tipoUsuario: usuario.tipoUsuario,
      tipoPersonal: usuario.tipoUsuario === 'INSTITUCION' ? 'Institucion' : 'Docente',
      roles: usuario.tipoUsuario === 'INSTITUCION' ? ['Institucion'] : ['Personal'],
      estado: usuario.estado,
      personaId: usuario.personaId || null,
      escuelaId: usuario.escuelaId || null,
      picture: usuario.fotoUrl || this.obtenerFoto(perfilGoogle),
      given_name: givenName,
      family_name: familyName,
      display_name: displayName,
      needsRegistration,
      needsSchoolRegistration: usuario.tipoUsuario === 'INSTITUCION' && !usuario.escuelaId
    };
  };
}

module.exports = new UsuarioService();