const db = require('../db/connection');

const listar = ({ laboratorio_id, fecha } = {}) => {
    let sql = `
    SELECT b.id, b.laboratorio_id, l.nombre AS laboratorio_nombre,
    b.fecha, b.hora_inicio, b.hora_fin, b.tipo, b.motivo
    FROM bloqueos b
    LEFT JOIN laboratorios l ON l.id = b.laboratorio_id
    WHERE 1 = 1`;

    const params = [];

    if (laboratorio_id !== undefined && laboratorio_id !== '' && laboratorio_id !== 'todos') {
        if (laboratorio_id === 'global' || laboratorio_id === null) {
            sql += ' AND b.laboratorio_id IS NULL';
        } else {
            sql += ' AND (b.laboratorio_id = ? OR b.laboratorio_id IS NULL)';
            params.push(Number(laboratorio_id));
        }
    }

    if (fecha) {
        sql += ' AND b.fecha = ?';
        params.push(fecha);
    }

    sql += ' ORDER BY b.fecha DESC, b.hora_inicio ASC';
    return db.prepare(sql).all(...params);
};

const obtenerPorId = (id) =>
    db
        .prepare(
            `SELECT b.id, b.laboratorio_id, l.nombre AS laboratorio_nombre,
            b.fecha, b.hora_inicio, b.hora_fin, b.tipo, b.motivo
            FROM bloqueos b
            LEFT JOIN laboratorios l ON l.id = b.laboratorio_id
            WHERE b.id = ?`
        )
        .get(id);

const existeSolapamiento = (laboratorioId, fecha, horaInicio, horaFin, excluirId = null) => {
    let sql = `
    SELECT id FROM bloqueos
    WHERE fecha = ?
    AND hora_inicio < ?
    AND hora_fin > ?`;

    const params = [fecha, horaFin, horaInicio];

    if (laboratorioId !== null) {
        sql += ' AND (laboratorio_id = ? OR laboratorio_id IS NULL)';
        params.push(laboratorioId);
    }

    if (excluirId) {
        sql += ' AND id != ?';
        params.push(excluirId);
    }

    return db.prepare(sql).get(...params);
};

const crear = ({ laboratorio_id, fecha, hora_inicio, hora_fin, tipo, motivo }) => {
    const info = db
        .prepare(
            `INSERT INTO bloqueos (laboratorio_id, fecha, hora_inicio, hora_fin, tipo, motivo)
            VALUES (?, ?, ?, ?, ?, ?)`
        )
        .run(laboratorio_id, fecha, hora_inicio, hora_fin, tipo, motivo || null);

    return obtenerPorId(info.lastInsertRowid);
};

const actualizar = (id, { laboratorio_id, fecha, hora_inicio, hora_fin, tipo, motivo }) => {
    db.prepare(
        `UPDATE bloqueos
        SET laboratorio_id = ?, fecha = ?, hora_inicio = ?, hora_fin = ?, tipo = ?, motivo = ?
        WHERE id = ?`
    ).run(laboratorio_id, fecha, hora_inicio, hora_fin, tipo, motivo || null, id);

    return obtenerPorId(id);
};

const eliminar = (id) => {
    const info = db.prepare('DELETE FROM bloqueos WHERE id = ?').run(id);
    return info.changes > 0;
};

module.exports = {
    listar,
    obtenerPorId,
    existeSolapamiento,
    crear,
    actualizar,
    eliminar,
};