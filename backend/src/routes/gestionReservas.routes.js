const express = require('express');

const service = require('../services/gestionReservas.service');
const verificarToken = require('../middlewares/auth.middleware');
const permitirRoles = require('../middlewares/roles.middleware');

const router = express.Router();

// Solo el administrador puede gestionar solicitudes
router.use(verificarToken, permitirRoles('ADMIN'));

function responderError(res, error) {
  const status = error.status || 500;

  if (status === 500) {
    console.error(error);
  }

  res.status(status).json({
    mensaje: status === 500
      ? 'Error interno del servidor'
      : error.message
  });
}

// Listar solicitudes de docentes
router.get('/', (req, res) => {
  try {
    res.json(service.listarSolicitudes());
  } catch (error) {
    responderError(res, error);
  }
});

// Aprobar o rechazar una solicitud
router.patch('/:id/estado', (req, res) => {
  try {
    const resultado = service.resolverSolicitud(
      req.params.id,
      req.body || {}
    );

    res.json(resultado);
  } catch (error) {
    responderError(res, error);
  }
});

module.exports = router;