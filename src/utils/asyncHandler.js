// Envuelve controladores async para derivar errores al middleware global de Express.
function asyncHandler(funcionAsincrona) {
  return function ejecutorAsincrono(solicitud, respuesta, siguiente) {
    Promise.resolve(funcionAsincrona(solicitud, respuesta, siguiente)).catch(siguiente);
  };
}

module.exports = asyncHandler;
