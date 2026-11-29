const express = require('express');
const service = require('../services/horarios.service');

const verificarToken = require('../middlewares/auth.middleware');
const permitirRoles = require('../middlewares/roles.middleware');

const router = express.Router();

router.use(verificarToken);

const manejar = (fn) => (req, res) => {
    try {
        fn(req, res);
    } catch (e) {
        const status = e.status || 500;
        if (status === 500) console.error(e);
        res.status(status).json({ mensaje: status === 500 ? 'Error interno del servidor' : e.message });
    }
};

// Cualquier usuario autenticado puede consultar las franjas de un laboratorio
router.get('/', manejar((req, res) => res.json(service.listarPorLaboratorio(req.query.laboratorio_id))));

// Solo el Administrador crea, edita o elimina franjas horarias
router.post('/', permitirRoles('ADMIN'), manejar((req, res) => res.status(201).json(service.crear(req.body || {}))));
router.put('/:id', permitirRoles('ADMIN'), manejar((req, res) => res.json(service.actualizar(req.params.id, req.body || {}))));
router.delete('/:id', permitirRoles('ADMIN'), manejar((req, res) => {
    service.eliminar(req.params.id);
    res.status(204).end();
}));

module.exports = router;