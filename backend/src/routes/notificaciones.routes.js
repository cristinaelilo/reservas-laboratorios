const express = require('express');
const service = require('../services/notificaciones.service');
const verificarToken = require('../middlewares/auth.middleware');

const router = express.Router();

// Todas las rutas requieren autenticacion
router.use(verificarToken);

// Manejo de errores
function responderError(res, error) {
  if (!error.status) {
    console.error(error);
  }

  return res.status(error.status || 500).json({
    mensaje: error.status
      ? error.message
      : 'Error interno del servidor'
  });
}

// Listar mis notificaciones
router.get('/', (req, res) => {
  try {
    const notificaciones = service.listarNotificaciones(
      req.usuario.id
    );

    res.json(notificaciones);
  } catch (error) {
    responderError(res, error);
  }
});

// Contar notificaciones no leidas
router.get('/no-leidas', (req, res) => {
  try {
    const resultado = service.contarNoLeidas(
      req.usuario.id
    );

    res.json(resultado);
  } catch (error) {
    responderError(res, error);
  }
});

// Marcar todas como leidas
router.patch('/leer-todas', (req, res) => {
  try {
    const resultado = service.marcarTodasLeidas(
      req.usuario.id
    );

    res.json(resultado);
  } catch (error) {
    responderError(res, error);
  }
});

// Marcar una notificacion como leida
router.patch('/:id/leida', (req, res) => {
  try {
    const resultado = service.marcarLeida(
      req.params.id,
      req.usuario.id
    );

    res.json(resultado);
  } catch (error) {
    responderError(res, error);
  }
});

module.exports = router;