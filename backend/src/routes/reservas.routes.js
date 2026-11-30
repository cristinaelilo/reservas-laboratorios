const express = require('express');
const service = require('../services/reservas.service');

const verificarToken = require('../middlewares/auth.middleware');
const permitirRoles = require('../middlewares/roles.middleware');

const router = express.Router();

// Solo un Estudiante con sesión iniciada
router.use(verificarToken, permitirRoles('ESTUDIANTE'));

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

// Crear reserva de puesto (confirmación automática -> APROBADA)
router.post(
    '/',
    manejar((req, res) => {
        const reserva = service.reservarPuesto(req.usuario, req.body || {});
        res.status(201).json({
            mensaje: 'Reserva confirmada automáticamente.',
            reserva,
        });
    })
);

// Historial y reservas activas del estudiante
router.get(
    '/mias',
    manejar((req, res) => res.json(service.misReservas(req.usuario)))
);

// Cancelar una reserva futura propia
router.patch(
    '/:id/cancelar',
    manejar((req, res) => {
        const reserva = service.cancelarReserva(req.usuario, req.params.id);
        res.json({
            mensaje: 'Reserva cancelada.',
            reserva,
        });
    })
);

module.exports = router;