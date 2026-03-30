const personalRepo = require('../repositories/personal.repository');
const personaRepo = require('../repositories/persona.repository');
const escuelaRepo = require('../repositories/escuela.repository');
const usuarioRepo = require('../repositories/usuario.repository');
const HttpError = require('../utils/httpError');

class PersonalService {
  // Normaliza email para evitar diferencias por mayúsculas o espacios.
  normalizarEmail = (email) => {
    return String(email || '').trim().toLowerCase();
  };

  // Limpia acentos y normaliza texto para chequeos sobre nombres institucionales.
  limpiarTexto = (texto) => {
    return String(texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  };

  // Regla de dominio: Solo correos oficiales de la Provincia.
  esCorreoABC = (email) => {
    return this.normalizarEmail(email).endsWith('@abc.gob.ar');
  };

  // Obtiene un nombre legible desde distintas variantes del perfil de Google.
  obtenerNombrePerfil = (perfilGoogle) => {
    return [
      perfilGoogle.displayName,
      perfilGoogle._json?.name,
      perfilGoogle.name?.givenName,
      perfilGoogle.name?.familyName
    ]
      .filter(Boolean)
      .join(' ')
      .trim();
  };

  // Detecta si el nombre de la cuenta sugiere una Institución (Escuela, Jardín, etc.)
  esCuentaInstitucional = (perfilGoogle) => {
    const nombre = this.limpiarTexto(this.obtenerNombrePerfil(perfilGoogle));
    return /(secundaria|escuela|institucion|instituto|colegio|jardin|tecnica|normal|agraria|ees|ees\s*n|secundaria\s*n|nro\.?\s*\d+|n°\s*\d+)/.test(
      nombre
    );
  };

  obtenerFoto = (perfilGoogle) => {
    return perfilGoogle.photos?.[0]?.value || null;
  };

  // Busca escuela por ID en .env o la primera activa en DB.
  obtenerEscuelaIdPorDefecto = async () => {
    if (process.env.ESCUELA_ID) {
      return process.env.ESCUELA_ID;
    }

    const escuela = await escuelaRepo.obtenerPrimeraActiva();
    if (!escuela) {
      // Nota: Si permitís registro sin escuela previa, esto debería devolver null en lugar de tirar error.
      throw new HttpError('No hay una escuela activa configurada para registrar personal', 500);
    }

    return escuela._id;
  };

  // Objeto de sesión para personal registrado (needsRegistration: false).
  construirSesionPersonal = (personal, perfilGoogle = null) => {
    const givenName =
      personal.personaId?.nombre ||
      perfilGoogle?.name?.givenName ||
      this.obtenerNombrePerfil(perfilGoogle) ||
      personal.email;

    const familyName = personal.personaId?.apellido || perfilGoogle?.name?.familyName || '';

    return {
      _id: personal._id,
      email: personal.email,
      roles: personal.roles || [],
      tipoPersonal: personal.tipoPersonal,
      escuelaId: personal.escuelaId,
      estado: personal.estado,
      given_name: givenName,
      family_name: familyName,
      picture: personal.fotoUrl || this.obtenerFoto(perfilGoogle),
      needsRegistration: false
    };
  };

  // Sesión temporal para nuevos docentes (needsRegistration: true).
  construirSesionRegistroPendiente = (perfilGoogle) => {
    const email = this.normalizarEmail(perfilGoogle.emails?.[0]?.value);

    return {
      email,
      roles: [],
      tipoPersonal: null,
      escuelaId: null,
      estado: 'SinRegistro',
      given_name: perfilGoogle.name?.givenName || perfilGoogle.displayName || email,
      family_name: perfilGoogle.name?.familyName || '',
      picture: this.obtenerFoto(perfilGoogle),
      googleId: perfilGoogle.id,
      needsRegistration: true
    };
  };

  // Gestiona cuentas de tipo Institución (acceso directo si es cuenta oficial).
  asegurarCuentaInstitucional = async (perfilGoogle) => {
    const email = this.normalizarEmail(perfilGoogle.emails?.[0]?.value);
    let personal = await personalRepo.obtenerPorIdGoogle(perfilGoogle.id);

    if (!personal) {
      personal = await personalRepo.obtenerPorEmail(email);
    }

    if (!personal) {
      personal = await personalRepo.crear({
        email,
        idGoogleUsuario: perfilGoogle.id,
        tipoPersonal: 'Institucion',
        roles: ['Institucion'],
        escuelaId: await this.obtenerEscuelaIdPorDefecto(),
        estado: 'Activo',
        fotoUrl: this.obtenerFoto(perfilGoogle)
      });
    } else {
      // Sincroniza ID de Google o foto si faltaban
      personal = await personalRepo.actualizarInformacionGoogle(
        personal,
        perfilGoogle.id,
        this.obtenerFoto(perfilGoogle)
      );
    }

    return personal;
  };

  // LÓGICA PRINCIPAL DE LOGIN
  resolverLoginGoogle = async (perfilGoogle) => {
    const email = this.normalizarEmail(perfilGoogle.emails?.[0]?.value);
    
    if (!email) {
      throw new HttpError('No se pudo obtener el email de Google', 400);
    }

    // 1. BLOQUEO ESTRICTO: Si no es @abc.gob.ar, no entra.
    if (!this.esCorreoABC(email)) {
      return {
        exito: false,
        mensaje: 'Acceso denegado. Utilice su cuenta institucional @abc.gob.ar'
      };
    }

    // 2. ¿Es una cuenta de Institución? (ej: ees123@abc.gob.ar con nombre "Escuela...")
    if (this.esCuentaInstitucional(perfilGoogle)) {
      const institucional = await this.asegurarCuentaInstitucional(perfilGoogle);
      return {
        exito: true,
        usuario: this.construirSesionPersonal(institucional, perfilGoogle)
      };
    }

    // 3. Flujo para Docentes/Personal nominal
    let personal = await personalRepo.obtenerPorIdGoogle(perfilGoogle.id);

    if (!personal) {
      personal = await personalRepo.obtenerPorEmail(email);
      if (!personal) {
        // Primera vez: a completar formulario de registro.
        return {
          exito: true,
          usuario: this.construirSesionRegistroPendiente(perfilGoogle)
        };
      }
      // Vinculamos cuenta existente con el ID de Google.
      personal = await personalRepo.actualizarInformacionGoogle(
        personal,
        perfilGoogle.id,
        this.obtenerFoto(perfilGoogle)
      );
    }

    // 4. Verificación de estado de cuenta registrada.
    if (['Inactivo', 'Licencia', 'Rechazado'].includes(personal.estado)) {
      return {
        exito: false,
        mensaje: 'Su estado actual no le permite ingresar al sistema.'
      };
    }

    return {
      exito: true,
      usuario: this.construirSesionPersonal(personal, perfilGoogle)
    };
  };

  obtenerPorId = async (idPersonal) => {
    return personalRepo.obtenerPorId(idPersonal);
  };

  registrarPersonalPendiente = async (usuarioSesion, datos) => {
    if (!usuarioSesion?.needsRegistration) {
      throw new HttpError('La sesion no requiere completar registro', 400);
    }

    const { nombre, apellido, cuil, fechaNacimiento } = datos;
    const fNac = fechaNacimiento ? new Date(fechaNacimiento) : null;

    if (!nombre || !apellido || !cuil || !fNac || Number.isNaN(fNac.getTime())) {
      throw new HttpError('Debe completar todos los campos obligatorios', 400);
    }

    const email = this.normalizarEmail(usuarioSesion.email);
    
    // Verificaciones de duplicados
    if (await personalRepo.obtenerPorEmail(email)) {
      throw new HttpError('Ya existe un registro con ese email', 409);
    }
    if (await personaRepo.obtenerPorCuil(cuil)) {
      throw new HttpError('Ya existe una persona con ese CUIL', 409);
    }

    const persona = await personaRepo.crear({
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      cuil: cuil.trim(),
      fechaNacimiento: fNac,
      email,
      tipoPersona: 'Personal'
    });

    return personalRepo.crear({
      personaId: persona._id,
      idGoogleUsuario: usuarioSesion.googleId,
      email,
      cuil: cuil.trim(),
      tipoPersonal: 'Docente',
      roles: ['Personal'],
      escuelaId: await this.obtenerEscuelaIdPorDefecto(),
      estado: 'Pendiente',
      fotoUrl: usuarioSesion.picture
    });
  };

  listarPendientes = async (escuelaId) => {
    const [pendientesLegacy, pendientesUsuario] = await Promise.all([
      personalRepo.listarPendientes(escuelaId),
      usuarioRepo.listarPendientesPersonal()
    ]);

    const legacyNormalizados = pendientesLegacy.map((item) => ({
      _id: item._id,
      origen: 'PERSONAL_LEGACY',
      personaId: item.personaId || null,
      email: item.email,
      cuil: item.cuil || item.personaId?.cuil || null,
      createdAt: item.createdAt
    }));

    const usuarioNormalizados = pendientesUsuario.map((item) => ({
      _id: item._id,
      origen: 'USUARIO',
      personaId: item.personaId || null,
      email: item.email,
      cuil: item.personaId?.cuil || null,
      createdAt: item.createdAt
    }));

    return [...legacyNormalizados, ...usuarioNormalizados].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );
  };

  actualizarEstado = async (idPersonal, estadoNuevo) => {
    const personal = await personalRepo.actualizarEstadoPorId(idPersonal, estadoNuevo);
    if (!personal) throw new HttpError('Personal no encontrado', 404);
    return personal;
  };

  actualizarEstadoPendiente = async (idRegistro, origen, estadoNuevo, escuelaId) => {
    if (origen === 'USUARIO') {
      const usuario = await usuarioRepo.obtenerPorId(idRegistro);
      if (!usuario) throw new HttpError('Usuario pendiente no encontrado', 404);

      const payload = { estado: estadoNuevo };
      if (estadoNuevo === 'ACTIVO' && escuelaId) {
        payload.escuelaId = escuelaId;
      }

      return usuarioRepo.actualizarPorId(idRegistro, payload);
    }

    return this.actualizarEstado(idRegistro, estadoNuevo === 'ACTIVO' ? 'Activo' : 'Rechazado');
  };

  rechazarPendiente = async (idRegistro, origen) => {
    if (origen === 'USUARIO') {
      const usuario = await usuarioRepo.obtenerPorId(idRegistro);
      if (!usuario) throw new HttpError('Usuario pendiente no encontrado', 404);
      await usuarioRepo.eliminarPorId(idRegistro);
      return true;
    }

    await this.actualizarEstado(idRegistro, 'Rechazado');
    return true;
  };
}

module.exports = new PersonalService();