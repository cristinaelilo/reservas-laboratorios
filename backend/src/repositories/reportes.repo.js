const db = require('../db/connection');

// Ocupación y uso por laboratorio (considera reservas confirmadas/finalizadas y opcionalmente rango de fechas)
const ocupacionPorLaboratorio = ({ desde = null, hasta = null } = {}) => {
    const filtrosFecha = [];
    const params = [];

    if (desde) {
        filtrosFecha.push('r.fecha >= ?');
        params.push(desde);
    }
    if (hasta) {
        filtrosFecha.push('r.fecha <= ?');
        params.push(hasta);
    }

    const condicionFecha = filtrosFecha.length ? `AND ${filtrosFecha.join(' AND ')}` : '';

    return db
        .prepare(
            `SELECT
         l.id AS laboratorio_id,
         l.nombre AS laboratorio_nombre,
         l.ubicacion,
         l.capacidad,
         l.estado AS laboratorio_estado,
         COUNT(r.id) AS total_reservas,
         COALESCE(SUM(CASE WHEN r.tipo = 'LABORATORIO' THEN 1 ELSE 0 END), 0) AS reservas_laboratorio,
         COALESCE(SUM(CASE WHEN r.tipo = 'PUESTO' THEN 1 ELSE 0 END), 0) AS reservas_puesto,
         COALESCE(SUM(CASE WHEN r.estado = 'APROBADA' THEN 1 ELSE 0 END), 0) AS activas,
         COALESCE(SUM(CASE WHEN r.estado = 'FINALIZADA' THEN 1 ELSE 0 END), 0) AS finalizadas,
         (SELECT COUNT(*) FROM horarios h WHERE h.laboratorio_id = l.id) AS franjas_semanales
       FROM laboratorios l
       LEFT JOIN reservas r
         ON r.laboratorio_id = l.id
        AND r.estado IN ('APROBADA', 'FINALIZADA')
        ${condicionFecha}
       GROUP BY l.id, l.nombre, l.ubicacion, l.capacidad, l.estado
       ORDER BY total_reservas DESC, l.nombre ASC`
        )
        .all(...params);
};

// Equipos ordenados por mayor cantidad de incidencias reportadas
const equiposConMasIncidencias = ({ limite = 10 } = {}) =>
    db
        .prepare(
            `SELECT
         e.id AS equipo_id,
         e.codigo AS equipo_codigo,
         e.tipo AS equipo_tipo,
         e.estado AS equipo_estado,
         l.id AS laboratorio_id,
         l.nombre AS laboratorio_nombre,
         COUNT(i.id) AS total_incidencias,
         COALESCE(SUM(CASE WHEN i.estado = 'ABIERTA' THEN 1 ELSE 0 END), 0) AS abiertas,
         COALESCE(SUM(CASE WHEN i.estado = 'EN_REVISION' THEN 1 ELSE 0 END), 0) AS en_revision,
         COALESCE(SUM(CASE WHEN i.estado = 'RESUELTA' THEN 1 ELSE 0 END), 0) AS resueltas,
         COALESCE(SUM(CASE WHEN i.prioridad = 'ALTA' AND i.estado != 'RESUELTA' THEN 1 ELSE 0 END), 0) AS criticas_pendientes
       FROM equipos e
       JOIN laboratorios l ON l.id = e.laboratorio_id
       JOIN incidencias i ON i.equipo_id = e.id
       GROUP BY e.id, e.codigo, e.tipo, e.estado, l.id, l.nombre
       ORDER BY total_incidencias DESC, criticas_pendientes DESC, e.codigo ASC
       LIMIT ?`
        )
        .all(Number(limite) || 10);

// Indicadores generales rápidos para las tarjetas resumen
const resumenGeneral = () => {
    const reservas = db
        .prepare(
            `SELECT
         COUNT(*) AS total,
         COALESCE(SUM(CASE WHEN estado IN ('APROBADA', 'FINALIZADA') THEN 1 ELSE 0 END), 0) AS efectivas,
         COALESCE(SUM(CASE WHEN estado = 'PENDIENTE' THEN 1 ELSE 0 END), 0) AS pendientes,
         COALESCE(SUM(CASE WHEN estado = 'CANCELADA' THEN 1 ELSE 0 END), 0) AS canceladas
       FROM reservas`
        )
        .get();

    const incidencias = db
        .prepare(
            `SELECT
         COUNT(*) AS total,
         COALESCE(SUM(CASE WHEN estado != 'RESUELTA' THEN 1 ELSE 0 END), 0) AS pendientes
       FROM incidencias`
        )
        .get();

    return { reservas, incidencias };
};

module.exports = {
    ocupacionPorLaboratorio,
    equiposConMasIncidencias,
    resumenGeneral,
};