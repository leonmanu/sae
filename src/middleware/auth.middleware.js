// Verifica sesion autenticada para proteger rutas privadas.
function requerirAutenticacion(solicitud, respuesta, siguiente) {
  if (solicitud.isAuthenticated()) {
    return siguiente();
  }

  return respuesta.redirect('/');
}

// Permite pasar solo a quienes todavia deben completar el registro interno.
function requerirRegistroPendiente(solicitud, respuesta, siguiente) {
  if (!solicitud.isAuthenticated()) {
    return respuesta.redirect('/');
  }

  if (solicitud.user?.needsRegistration) {
    return siguiente();
  }

  return respuesta.redirect('/dashboard');
}

// Habilita paneles administrativos solo para rol Institucion activo.
function requerirInstitucion(solicitud, respuesta, siguiente) {
  if (!solicitud.isAuthenticated()) {
    return respuesta.redirect('/');
  }

  if (
    solicitud.user?.tipoPersonal === 'Institucion' &&
    ['ACTIVO', 'Activo'].includes(solicitud.user?.estado)
  ) {
    return siguiente();
  }

  return respuesta.redirect('/dashboard');
}

// Permite configurar la escuela a cuentas institucionales pendientes.
function requerirInstitucionPendiente(solicitud, respuesta, siguiente) {
  if (!solicitud.isAuthenticated()) {
    return respuesta.redirect('/');
  }

  if (
    solicitud.user?.tipoUsuario === 'INSTITUCION' &&
    solicitud.user?.estado === 'CONFIGURACION_PENDIENTE'
  ) {
    return siguiente();
  }

  return respuesta.redirect('/dashboard');
}

// Restringe acciones operativas a personal activo no institucional.
function requerirPersonalActivo(solicitud, respuesta, siguiente) {
  if (!solicitud.isAuthenticated()) {
    return respuesta.redirect('/');
  }

  if (solicitud.user?.needsRegistration) {
    return respuesta.redirect('/registro/completar');
  }

  if (solicitud.user?.tipoPersonal === 'Institucion') {
    return respuesta.redirect('/dashboard');
  }

  if (solicitud.user?.estado === 'Activo') {
    return siguiente();
  }

  return respuesta.redirect('/dashboard');
}

module.exports = {
  requerirAutenticacion,
  requerirRegistroPendiente,
  requerirInstitucion,
  requerirInstitucionPendiente,
  requerirPersonalActivo
};