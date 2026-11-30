const repo = require('../repositories/bloqueos.repo');

const TIPOS_VALIDOS = ['CLASE_FIJA', 'MANTENIMIENTO', 'FERIADO'];
const REGEX_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const REGEX_HORA = /^([01]\d|2[0-3]):([0-5]\d)$/;

const crearError = (status, message) => {
    const err = new Error(message);
    err.status = status;
    return err;
};

const normalizarLabId = (valor) => {
    if (valor === undefined || valor === null || valor === '' || valor === 'TODOS') {
        return null;
    }
    const id = Number(valor);
    if (!id || Number.isNaN(id)) {
        throw crearError(400, 'El laboratorio especificado no es válido');
    }
    return id;
};

const validarDatos = ({ laboratorio_id, fecha, hora_inicio, hora_fin, tipo, motivo }) => {
    const labId = normalizarLabId(laboratorio_id);

    if (!fecha || !REGEX_FECHA.test(fecha)) {
        throw crearError(400, 'La fecha debe tener formato YYYY-MM-DD');
    }
    if (!REGEX_HORA.test(hora_inicio) || !REGEX_HORA.test(hora_fin)) {
        throw crearError(400, 'Las horas deben tener formato HH:MM');
    }
    if (hora_fin <= hora_inicio) {
        throw crearError(400, 'La hora de fin debe ser mayor a la hora de inicio');
    }
    if (!TIPOS_VALIDOS.includes(tipo)) {
        throw crearError(400, 'El tipo debe ser CLASE_FIJA, MANTENIMIENTO o FERIADO');
    }

    return {
        laboratorio_id: labId,
        fecha,
        hora_inicio,
        hora_fin,
        tipo,
        motivo: motivo ? String(motivo).trim() : null,
    };
};

const listar = (filtros) => repo.listar(filtros);

const crear = (datos) => {
    const limpio = validarDatos(datos);

    if (
        repo.existeSolapamiento(
            limpio.laboratorio_id,
            limpio.fecha,
            limpio.hora_inicio,
            limpio.hora_fin
        )
    ) {
        throw crearError(
            409,
            'Ya existe un bloqueo que se cruza en esa fecha y franja horaria'
        );
    }

    try {
        return repo.crear(limpio);
    } catch (e) {
        if (e.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
            throw crearError(404, 'El laboratorio especificado no existe');
        }
        throw e;
    }
};

const actualizar = (id, datos) => {
    const actual = repo.obtenerPorId(Number(id));
    if (!actual) {
        throw crearError(404, 'Bloqueo no encontrado');
    }

    const limpio = validarDatos({
        laboratorio_id: datos.laboratorio_id !== undefined ? datos.laboratorio_id : actual.laboratorio_id,
        fecha: datos.fecha ?? actual.fecha,
        hora_inicio: datos.hora_inicio ?? actual.hora_inicio,
        hora_fin: datos.hora_fin ?? actual.hora_fin,
        tipo: datos.tipo ?? actual.tipo,
        motivo: datos.motivo !== undefined ? datos.motivo : actual.motivo,
    });

    if (
        repo.existeSolapamiento(
            limpio.laboratorio_id,
            limpio.fecha,
            limpio.hora_inicio,
            limpio.hora_fin,
            actual.id
        )
    ) {
        throw crearError(
            409,
            'El bloqueo actualizado se cruza con otro bloqueo existente'
        );
    }

    try {
        return repo.actualizar(actual.id, limpio);
    } catch (e) {
        if (e.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
            throw crearError(404, 'El laboratorio especificado no existe');
        }
        throw e;
    }
};

const eliminar = (id) => {
    const ok = repo.eliminar(Number(id));
    if (!ok) {
        throw crearError(404, 'Bloqueo no encontrado');
    }
};

module.exports = {
    listar,
    crear,
    actualizar,
    eliminar,
};