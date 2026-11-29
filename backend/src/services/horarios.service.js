const repo = require('../repositories/horarios.repo');

const REGEX_HORA = /^([01]\d|2[0-3]):([0-5]\d)$/;

const crearError = (status, message) => {
    const err = new Error(message);
    err.status = status;
    return err;
};

const listarPorLaboratorio = (laboratorioId) => {
    const id = Number(laboratorioId);
    if (!id || Number.isNaN(id)) {
        throw crearError(400, 'Debe especificar un laboratorio_id válido');
    }
    return repo.listarPorLaboratorio(id);
};

const crear = ({ laboratorio_id, dia_semana, hora_inicio, hora_fin }) => {
    const labId = Number(laboratorio_id);
    const dia = Number(dia_semana);

    if (!labId || Number.isNaN(labId)) {
        throw crearError(400, 'Debe seleccionar un laboratorio válido');
    }
    if (!Number.isInteger(dia) || dia < 1 || dia > 7) {
        throw crearError(400, 'El día de la semana debe estar entre 1 (Lunes) y 7 (Domingo)');
    }
    if (!REGEX_HORA.test(hora_inicio) || !REGEX_HORA.test(hora_fin)) {
        throw crearError(400, 'Las horas deben tener formato HH:MM');
    }
    if (hora_fin <= hora_inicio) {
        throw crearError(400, 'La hora de fin debe ser mayor a la hora de inicio');
    }

    if (repo.existeSolapamiento(labId, dia, hora_inicio, hora_fin)) {
        throw crearError(409, 'La franja horaria se cruza con otro horario en ese día y laboratorio');
    }

    try {
        return repo.crear({
            laboratorio_id: labId,
            dia_semana: dia,
            hora_inicio,
            hora_fin,
        });
    } catch (e) {
        if (e.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
            throw crearError(404, 'El laboratorio especificado no existe');
        }
        throw e;
    }
};

const actualizar = (id, { dia_semana, hora_inicio, hora_fin }) => {
    const actual = repo.obtenerPorId(Number(id));
    if (!actual) {
        throw crearError(404, 'Horario no encontrado');
    }

    const dia = dia_semana !== undefined ? Number(dia_semana) : actual.dia_semana;
    const inicio = hora_inicio || actual.hora_inicio;
    const fin = hora_fin || actual.hora_fin;

    if (!Number.isInteger(dia) || dia < 1 || dia > 7) {
        throw crearError(400, 'El día de la semana debe estar entre 1 y 7');
    }
    if (!REGEX_HORA.test(inicio) || !REGEX_HORA.test(fin)) {
        throw crearError(400, 'Las horas deben tener formato HH:MM');
    }
    if (fin <= inicio) {
        throw crearError(400, 'La hora de fin debe ser mayor a la hora de inicio');
    }

    if (repo.existeSolapamiento(actual.laboratorio_id, dia, inicio, fin, actual.id)) {
        throw crearError(409, 'La franja horaria se cruza con otro horario existente');
    }

    return repo.actualizar(actual.id, {
        dia_semana: dia,
        hora_inicio: inicio,
        hora_fin: fin,
    });
};

const eliminar = (id) => {
    try {
        const ok = repo.eliminar(Number(id));
        if (!ok) {
            throw crearError(404, 'Horario no encontrado');
        }
    } catch (e) {
        if (e.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
            throw crearError(409, 'No se puede eliminar el horario porque tiene reservas asociadas');
        }
        throw e;
    }
};

module.exports = {
    listarPorLaboratorio,
    crear,
    actualizar,
    eliminar,
};