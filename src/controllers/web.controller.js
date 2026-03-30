class WebController {
  // Cambiamos 'inicio' por 'mostrarInicio'
  mostrarInicio = async (req, res) => {
    res.render('pages/index', {
      titulo: 'Sistema de Gestión Académica'
    });
  };

  // Cambiamos 'panelPrincipal' por 'mostrarPanel'
  mostrarPanel = async (req, res) => {
    // Si el usuario tiene registro pendiente, lo mandamos allá
    if (req.user?.needsRegistration) {
      return res.redirect('/registro/completar');
    }

    if (
      req.user?.tipoUsuario === 'INSTITUCION' &&
      req.user?.estado === 'CONFIGURACION_PENDIENTE'
    ) {
      return res.redirect('/admin/registrar-escuela');
    }

    return res.render('pages/dashboard', {
      titulo: 'Panel Principal - SiGeT'
    });
  };
}

// Exportamos una instancia de la clase
module.exports = new WebController();