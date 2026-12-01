const express = require('express');
const service = require('../services/reportes.service');
const verificarToken = require('../middlewares/auth.middleware');
const permitirRoles = require('../middlewares/roles.middleware');

const router = express.Router();

router.use(verificarToken, permitirRoles('ADMIN'));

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

// Reporte consolidado (resumen + ocupación por laboratorio + equipos con más incidencias)
router.get(
    '/',
    manejar((req, res) => {
        const { desde, hasta, limite } = req.query;
        res.json(
            service.obtenerPanelReportes({
                desde: desde || null,
                hasta: hasta || null,
                limite: limite || 10,
            })
        );
    })
);

// Endpoint específico: ocupación por laboratorio
router.get(
    '/ocupacion',
    manejar((req, res) => {
        const { desde, hasta } = req.query;
        res.json(service.obtenerOcupacion({ desde: desde || null, hasta: hasta || null }));
    })
);

// Endpoint específico: equipos con más incidencias
router.get(
    '/equipos-incidencias',
    manejar((req, res) => {
        res.json(service.obtenerEquiposConMasIncidencias({ limite: req.query.limite || 10 }));
    })
);

module.exports = router;