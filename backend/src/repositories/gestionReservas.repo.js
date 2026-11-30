const db = require('../db/connection');
const reservasRepo = require('./reservas.repo');

function listarSolicitudes() {
  return db.prepare(`
    SELECT r.*,
           u.nombre AS usuario_nombre,
           u.correo AS usuario_correo,
           l.nombre AS laboratorio_nombre,
           h.hora_inicio,
           h.hora_fin
    FROM reservas r
    JOIN usuarios u ON u.id = r.usuario_id
    JOIN laboratorios l ON l.id = r.laboratorio_id
    JOIN horarios h ON h.id = r.horario_id
    WHERE r.tipo = 'LABORATORIO'
    ORDER BY
      CASE WHEN r.estado = 'PENDIENTE' THEN 0 ELSE 1 END,
      r.fecha ASC,
      h.hora_inicio ASC
  `).all();
}

function obtenerSolicitud(id) {
  return reservasRepo.obtenerPorId(id);
}

function existeConflicto(reserva) {
  return db.prepare(`
    SELECT r.id
    FROM reservas r
    JOIN horarios h ON h.id = r.horario_id
    WHERE r.id <> ?
      AND r.fecha = ?
      AND h.hora_inicio < ?
      AND h.hora_fin > ?
      AND (
        (
          r.usuario_id = ?
          AND r.estado IN ('PENDIENTE', 'APROBADA')
        )
        OR
        (
          r.laboratorio_id = ?
          AND (
            r.estado = 'APROBADA'
            OR (
              r.tipo = 'PUESTO'
              AND r.estado = 'PENDIENTE'
            )
          )
        )
      )
    LIMIT 1
  `).get(
    reserva.id,
    reserva.fecha,
    reserva.hora_fin,
    reserva.hora_inicio,
    reserva.usuario_id,
    reserva.laboratorio_id
  );
}

function actualizarEstado(id, estado, mensaje) {
  const resultado = db.prepare(`
    UPDATE reservas
    SET estado = ?, mensaje_admin = ?
    WHERE id = ?
      AND tipo = 'LABORATORIO'
      AND estado = 'PENDIENTE'
  `).run(estado, mensaje, id);

  if (resultado.changes === 0) {
    return null;
  }

  return obtenerSolicitud(id);
}

function transaccion(fn) {
  return db.transaction(fn).immediate();
}

module.exports = {
  listarSolicitudes,
  obtenerSolicitud,
  existeConflicto,
  actualizarEstado,
  transaccion
};