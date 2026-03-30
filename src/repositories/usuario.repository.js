const Usuario = require('../model/Usuario');

class UsuarioRepository {
  async obtenerPorEmail(email) {
    return Usuario.findOne({ email }).exec();
  }

  async obtenerPorGoogleId(googleId) {
    return Usuario.findOne({ googleId }).exec();
  }

  async obtenerPorId(usuarioId) {
    return Usuario.findById(usuarioId).populate('personaId').exec();
  }

  async listarPendientesPersonal() {
    return Usuario.find({ tipoUsuario: 'PERSONAL', estado: 'PENDIENTE_APROBACION' })
      .populate('personaId')
      .sort({ createdAt: 1 })
      .exec();
  }

  async crear(datosUsuario) {
    return Usuario.create(datosUsuario);
  }

  async actualizarPorId(usuarioId, cambios) {
    return Usuario.findByIdAndUpdate(usuarioId, cambios, { new: true }).exec();
  }

  async eliminarPorId(usuarioId) {
    return Usuario.findByIdAndDelete(usuarioId).exec();
  }
}

module.exports = new UsuarioRepository();