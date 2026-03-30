const Personal = require('../model/Personal');

class PersonalRepository {
  // Busca por identificador de Google para resolver login federado.
  async obtenerPorIdGoogle(idGoogle) {
    return Personal.findOne({ idGoogleUsuario: idGoogle }).populate('personaId').exec();
  }

  // Busca por email institucional o personal normalizado.
  async obtenerPorEmail(email) {
    return Personal.findOne({ email }).populate('personaId').exec();
  }

  // Obtiene el personal por id con su persona asociada.
  async obtenerPorId(idPersonal) {
    return Personal.findById(idPersonal).populate('personaId').exec();
  }

  // Crea personal y devuelve la version poblada para uso directo en servicio/controlador.
  async crear(datosPersonal) {
    const personalCreado = await Personal.create(datosPersonal);
    return this.obtenerPorId(personalCreado._id);
  }

  // Sincroniza datos de Google sobre un documento ya existente.
  async actualizarInformacionGoogle(documentoPersonal, idGoogle, urlFoto) {
    documentoPersonal.idGoogleUsuario = idGoogle;
    if (urlFoto) {
      documentoPersonal.fotoUrl = urlFoto;
    }

    await documentoPersonal.save();
    return this.obtenerPorId(documentoPersonal._id);
  }

  // Lista personal pendiente para aprobaciones institucionales.
  async listarPendientes(escuelaId) {
    return Personal.find({ escuelaId, estado: 'Pendiente', tipoPersonal: { $ne: 'Institucion' } })
      .populate('personaId')
      .sort({ createdAt: 1 })
      .exec();
  }

  // Cambia estado de personal y retorna el registro actualizado.
  async actualizarEstadoPorId(idPersonal, estadoNuevo) {
    return Personal.findByIdAndUpdate(idPersonal, { estado: estadoNuevo }, { new: true })
      .populate('personaId')
      .exec();
  }
}

module.exports = new PersonalRepository();
