const escuelaRepo = require('../repositories/escuela.repository');
const usuarioRepo = require('../repositories/usuario.repository');
const HttpError = require('../utils/httpError');

class EscuelaService {
  normalizarTexto = (valor) => {
    return String(valor || '').trim();
  };

  normalizarCue = (cue) => {
    return this.normalizarTexto(cue).replace(/\s+/g, '');
  };

  registrarEscuelaInstitucional = async (usuarioSesion, datosFormulario) => {
    if (!usuarioSesion) {
      throw new HttpError('Sesion invalida para registrar escuela', 401);
    }

    if (usuarioSesion.tipoUsuario !== 'INSTITUCION') {
      throw new HttpError('Solo las cuentas institucionales pueden registrar escuela', 403);
    }

    if (!['CONFIGURACION_PENDIENTE', 'ACTIVO'].includes(usuarioSesion.estado)) {
      throw new HttpError('La cuenta no se encuentra habilitada para configurar escuela', 403);
    }

    if (usuarioSesion.escuelaId) {
      throw new HttpError('La cuenta institucional ya tiene una escuela asociada', 409);
    }

    const emailSesion = this.normalizarTexto(usuarioSesion.email).toLowerCase();
    const googleIdSesion = this.normalizarTexto(usuarioSesion.googleId);

    if (!emailSesion || !googleIdSesion) {
      throw new HttpError('La sesion no contiene datos de Google suficientes', 400);
    }

    const cue = this.normalizarCue(datosFormulario.cue);
    const nombre = this.normalizarTexto(datosFormulario.nombre);

    if (!cue || !/^\d{7,12}$/.test(cue)) {
      throw new HttpError('El CUE es obligatorio y debe contener solo numeros (7 a 12 digitos)', 400);
    }

    if (!nombre) {
      throw new HttpError('El nombre de la escuela es obligatorio', 400);
    }

    const yaExiste = await escuelaRepo.obtenerPorCue(cue);
    if (yaExiste) {
      throw new HttpError('Ya existe una escuela registrada con ese CUE', 409);
    }

    const escuelaCreada = await escuelaRepo.crear({
      cue,
      nombre,
      modalidad: this.normalizarTexto(datosFormulario.modalidad) || undefined,
      numero: this.normalizarTexto(datosFormulario.numero) || undefined,
      partido: this.normalizarTexto(datosFormulario.partido) || undefined,
      domicilio: this.normalizarTexto(datosFormulario.domicilio) || undefined,
      telefono: this.normalizarTexto(datosFormulario.telefono) || undefined,
      email: this.normalizarTexto(datosFormulario.email) || emailSesion,
      activo: true
    });

    let usuarioActualizado = null;
    try {
      if (usuarioSesion._id) {
        usuarioActualizado = await usuarioRepo.actualizarPorId(usuarioSesion._id, {
          escuelaId: escuelaCreada._id,
          estado: 'ACTIVO'
        });
      } else {
        if (await usuarioRepo.obtenerPorEmail(emailSesion)) {
          throw new HttpError('Ya existe un usuario institucional con ese email', 409);
        }

        if (await usuarioRepo.obtenerPorGoogleId(googleIdSesion)) {
          throw new HttpError('Ya existe un usuario institucional con ese Google ID', 409);
        }

        usuarioActualizado = await usuarioRepo.crear({
          email: emailSesion,
          googleId: googleIdSesion,
          fotoUrl: usuarioSesion.picture || null,
          tipoUsuario: 'INSTITUCION',
          estado: 'ACTIVO',
          personaId: null,
          escuelaId: escuelaCreada._id
        });
      }
    } catch (error) {
      await escuelaRepo.eliminarPorId(escuelaCreada._id);
      throw error;
    }

    return { escuela: escuelaCreada, usuario: usuarioActualizado };
  };
}

module.exports = new EscuelaService();