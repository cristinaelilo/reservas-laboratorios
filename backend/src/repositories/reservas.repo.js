// Consultas SQL de reservas. Lo usan las solicitudes del Docente (C8) y las reservas del Estudiante (B8).
const db = require('../db/connection');

// Reserva con los datos que se muestran en pantalla (laboratorio, franja, equipo y usuario)
const DETALLE = `
  SELECT r.id, r.usuario_id, r.laboratorio_id, r.horario_id, r.equipo_id, r.fecha, r.tipo,
        r.asignatura, r.motivo, r.estado, r.mensaje_admin, r.creada_en,
        l.nombre AS laboratorio_nombre, h.hora_inicio, h.hora_fin,
        u.nombre AS usuario_nombre, e.codigo AS equipo_codigo, e.tipo AS equipo_tipo
  FROM reservas r
  JOIN laboratorios l ON l.id = r.laboratorio_id
  JOIN horarios h ON h.id = r.horario_id
  JOIN usuarios u ON u.id = r.usuario_id
  LEFT JOIN equipos e ON e.id = r.equipo_id`;

const obtenerPorId = (id) => db.prepare(`${DETALLE} WHERE r.id = ?`).get(id);

const listarPorUsuario = (usuarioId) =>
  db
    .prepare(`${DETALLE} WHERE r.usuario_id = ? ORDER BY r.fecha DESC, h.hora_inicio DESC, r.id DESC`)
    .all(usuarioId);

const crear = ({
  usuario_id,
  laboratorio_id,
  horario_id,
  equipo_id = null,
  fecha,
  tipo,
  asignatura = null,
  motivo = null,
  estado = 'PENDIENTE',
}) => {
  const info = db
    .prepare(
      `INSERT INTO reservas (usuario_id, laboratorio_id, horario_id, equipo_id, fecha, tipo, asignatura, motivo, estado)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(usuario_id, laboratorio_id, horario_id, equipo_id, fecha, tipo, asignatura, motivo, estado);
  return obtenerPorId(info.lastInsertRowid);
};

const actualizarEstado = (id, estado) => {
  db.prepare('UPDATE reservas SET estado = ? WHERE id = ?').run(estado, id);
  return obtenerPorId(id);
};

const finalizarVencidas = (fechaHoy, horaActual) => {
  const info = db
    .prepare(
      `UPDATE reservas
        SET estado = 'FINALIZADA'
        WHERE estado = 'APROBADA'
          AND (
            fecha < ?
            OR (
            fecha = ?
            AND EXISTS (
              SELECT 1 FROM horarios h
              WHERE h.id = reservas.horario_id
              AND h.hora_fin <= ?
            )
          )
        )`
    )
    .run(fechaHoy, fechaHoy, horaActual);

  return info.changes;
};

module.exports = { obtenerPorId, listarPorUsuario, crear, actualizarEstado, finalizarVencidas };