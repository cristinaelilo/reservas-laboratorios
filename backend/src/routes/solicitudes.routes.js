const express = require('express');
const service = require('../services/solicitudes.service');

const verificarToken = require('../middlewares/auth.middleware');
const permitirRoles = require('../middlewares/roles.middleware');

const router = express.Router();

// Solo un Docente con sesión iniciada
router.use(verificarToken, permitirRoles('DOCENTE'));

// Convierte los errores del servicio en respuestas HTTP
const manejar = (fn) => (req, res) => {
  try {
    fn(req, res);
  } catch (e) {
    const status = e.status || 500;
    if (status === 500) console.error(e);
    res.status(status).json({ mensaje: status === 500 ? 'Error interno del servidor' : e.message });
  }
};

// Solicitar un laboratorio completo (queda PENDIENTE)
router.post('/', manejar((req, res) => {
  const reserva = service.solicitarLaboratorio(req.usuario, req.body || {});
  res.status(201).json({ mensaje: 'Solicitud enviada. El administrador la revisará.', reserva });
}));

// Mis solicitudes y reservas
router.get('/mias', manejar((req, res) => res.json(service.misReservas(req.usuario))));

module.exports = router;