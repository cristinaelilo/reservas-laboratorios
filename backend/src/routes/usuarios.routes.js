const express = require('express');
const service = require('../services/usuarios.service');

const verificarToken = require('../middlewares/auth.middleware');
const permitirRoles = require('../middlewares/roles.middleware');

const router = express.Router();

// Todas las rutas exigen sesión iniciada y rol ADMIN
router.use(verificarToken, permitirRoles('ADMIN'));

// Wrapper asíncrono para capturar errores síncronos y promesas rechazadas (bcrypt)
const manejar = (fn) => async (req, res) => {
    try {
        await fn(req, res);
    } catch (e) {
        const status = e.status || 500;
        if (status === 500) console.error(e);
        res.status(status).json({ error: status === 500 ? 'Error interno del servidor' : e.message });
    }
};

// Listar usuarios (admite ?rol=DOCENTE&busqueda=brandon)
router.get(
    '/',
    manejar(async (req, res) => {
        const { rol, busqueda } = req.query;
        const lista = service.listarUsuarios({ rol, busqueda });
        res.json(lista);
    })
);

// Obtener un usuario por ID
router.get(
    '/:id',
    manejar(async (req, res) => {
        const usuario = service.obtenerUsuario(req.params.id);
        res.json(usuario);
    })
);

// Crear nuevo docente o estudiante
router.post(
    '/',
    manejar(async (req, res) => {
        const creado = await service.crearUsuario(req.body);
        res.status(201).json(creado);
    })
);

// Editar datos de usuario
router.put(
    '/:id',
    manejar(async (req, res) => {
        const actualizado = await service.actualizarUsuario(req.params.id, req.body);
        res.json(actualizado);
    })
);

// Activar o desactivar cuenta sin borrar historial
router.patch(
    '/:id/estado',
    manejar(async (req, res) => {
        const actualizado = service.cambiarEstadoUsuario(req.params.id, req.body.activo);
        res.json(actualizado);
    })
);

module.exports = router;