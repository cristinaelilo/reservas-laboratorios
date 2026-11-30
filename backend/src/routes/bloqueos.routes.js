const express = require('express');
const service = require('../services/bloqueos.service');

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
        res.status(status).json({
            mensaje: status === 500 ? 'Error interno del servidor' : e.message,
        });
    }
};

// Cualquier usuario autenticado puede consultar bloqueos activos
router.get(
    '/',
    manejar((req, res) => {
        const { laboratorio_id, fecha } = req.query;
        res.json(service.listar({ laboratorio_id, fecha }));
    })
);

// Solo el Administrador crea, edita o elimina bloqueos
router.post(
    '/',
    permitirRoles('ADMIN'),
    manejar((req, res) => res.status(201).json(service.crear(req.body || {})))
);

router.put(
    '/:id',
    permitirRoles('ADMIN'),
    manejar((req, res) => res.json(service.actualizar(req.params.id, req.body || {})))
);

router.delete(
    '/:id',
    permitirRoles('ADMIN'),
    manejar((req, res) => {
        service.eliminar(req.params.id);
        res.status(204).end();
    })
);

module.exports = router;