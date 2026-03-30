const Persona = require('../model/Persona');

class PersonaRepository {
  // Crea el registro de persona base antes de enlazarlo con personal u otras entidades.
  async crear(datosPersona) {
    return Persona.create(datosPersona);
  }

  // Busca una persona por CUIL para evitar duplicados de identidad.
  async obtenerPorCuil(cuil) {
    return Persona.findOne({ cuil }).exec();
  }

  async obtenerPorDni(dni) {
    return Persona.findOne({ dni }).exec();
  }

  async eliminarPorId(personaId) {
    return Persona.findByIdAndDelete(personaId).exec();
  }
}

module.exports = new PersonaRepository();