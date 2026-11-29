const db = require('../db/connection');

const listarPorLaboratorio = (laboratorioId) =>
    db
        .prepare(
            `SELECT id, laboratorio_id, dia_semana, hora_inicio, hora_fin
       FROM horarios
       WHERE laboratorio_id = ?
       ORDER BY dia_semana ASC, hora_inicio ASC`
        )
        .all(laboratorioId);

const obtenerPorId = (id) =>
    db.prepare('SELECT * FROM horarios WHERE id = ?').get(id);

const existeSolapamiento = (laboratorioId, diaSemana, horaInicio, horaFin, excluirId = null) => {
    if (excluirId) {
        return db
            .prepare(
                `SELECT id FROM horarios
         WHERE laboratorio_id = ? AND dia_semana = ? AND id != ?
           AND hora_inicio < ? AND hora_fin > ?`
            )
            .get(laboratorioId, diaSemana, excluirId, horaFin, horaInicio);
    }

    return db
        .prepare(
            `SELECT id FROM horarios
       WHERE laboratorio_id = ? AND dia_semana = ?
         AND hora_inicio < ? AND hora_fin > ?`
        )
        .get(laboratorioId, diaSemana, horaFin, horaInicio);
};

const crear = ({ laboratorio_id, dia_semana, hora_inicio, hora_fin }) => {
    const info = db
        .prepare(
            `INSERT INTO horarios (laboratorio_id, dia_semana, hora_inicio, hora_fin)
       VALUES (?, ?, ?, ?)`
        )
        .run(laboratorio_id, dia_semana, hora_inicio, hora_fin);

    return obtenerPorId(info.lastInsertRowid);
};

const actualizar = (id, { dia_semana, hora_inicio, hora_fin }) => {
    db.prepare(
        `UPDATE horarios
     SET dia_semana = ?, hora_inicio = ?, hora_fin = ?
     WHERE id = ?`
    ).run(dia_semana, hora_inicio, hora_fin, id);

    return obtenerPorId(id);
};

const eliminar = (id) => {
    const info = db.prepare('DELETE FROM horarios WHERE id = ?').run(id);
    return info.changes > 0;
};

module.exports = {
    listarPorLaboratorio,
    obtenerPorId,
    existeSolapamiento,
    crear,
    actualizar,
    eliminar,
};