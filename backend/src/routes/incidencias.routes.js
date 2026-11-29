const express = require('express');
const service = require('../services/incidencias.service');

const verificarToken = require('../middlewares/auth.middleware');
const permitirRoles = require('../middlewares/roles.middleware');

const router = express.Router();

router.use(verificarToken);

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

// Docente y Estudiante reportan un daño
router.post('/', permitirRoles('DOCENTE', 'ESTUDIANTE'), manejar((req, res) => {
  const incidencia = service.reportar(req.usuario, req.body || {});
  res.status(201).json({ mensaje: 'Incidencia reportada correctamente', incidencia });
}));

// Mis incidencias
router.get('/mias', permitirRoles('DOCENTE', 'ESTUDIANTE'), manejar((req, res) => res.json(service.misIncidencias(req.usuario))));

// El Administrador ve todas (filtro opcional: ?estado=ABIERTA)
router.get('/', permitirRoles('ADMIN'), manejar((req, res) => res.json(service.listar(req.query.estado))));

// El Administrador actualiza la incidencia y/o el estado del equipo
router.patch('/:id', permitirRoles('ADMIN'), manejar((req, res) => {
  const resultado = service.actualizar(req.params.id, req.body || {});
  res.json({ mensaje: 'Incidencia actualizada correctamente', ...resultado });
}));

module.exports = router;
