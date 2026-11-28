const express = require('express');
const service = require('../services/disponibilidad.service');

const verificarToken = require('../middlewares/auth.middleware');

const router = express.Router();

// Cualquier usuario con sesión puede consultar la disponibilidad
router.use(verificarToken);

// GET /api/disponibilidad?laboratorio_id=1&fecha=2026-12-07
router.get('/', (req, res) => {
  try {
    res.json(service.consultar(req.query.laboratorio_id, req.query.fecha));
  } catch (e) {
    const status = e.status || 500;
    if (status === 500) console.error(e);
    res.status(status).json({ mensaje: status === 500 ? 'Error interno del servidor' : e.message });
  }
});

module.exports = router;