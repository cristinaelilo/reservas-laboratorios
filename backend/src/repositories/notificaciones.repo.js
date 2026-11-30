const db = require('../db/connection');

// Listar las notificaciones de un usuario
function listarNotificaciones(usuarioId) {
  return db.prepare(`
    SELECT *
    FROM notificaciones
    WHERE usuario_id = ?
    ORDER BY creada_en DESC, id DESC
  `).all(usuarioId);
}

// Obtener una notificacion del usuario
function obtenerNotificacion(id, usuarioId) {
  return db.prepare(`
    SELECT *
    FROM notificaciones
    WHERE id = ? AND usuario_id = ?
  `).get(id, usuarioId);
}

// Contar las notificaciones no leidas
function contarNoLeidas(usuarioId) {
  const resultado = db.prepare(`
    SELECT COUNT(*) AS total
    FROM notificaciones
    WHERE usuario_id = ? AND leida = 0
  `).get(usuarioId);

  return resultado.total;
}

// Crear una notificacion
function crearNotificacion(datos) {
  const resultado = db.prepare(`
    INSERT INTO notificaciones (
      usuario_id,
      mensaje,
      reserva_id,
      incidencia_id
    )
    VALUES (?, ?, ?, ?)
  `).run(
    datos.usuario_id,
    datos.mensaje,
    datos.reserva_id ?? null,
    datos.incidencia_id ?? null
  );

  return obtenerNotificacion(
    resultado.lastInsertRowid,
    datos.usuario_id
  );
}

// Marcar una notificacion como leida
function marcarLeida(id, usuarioId) {
  return db.prepare(`
    UPDATE notificaciones
    SET leida = 1
    WHERE id = ? AND usuario_id = ?
  `).run(id, usuarioId);
}

// Marcar todas como leidas
function marcarTodasLeidas(usuarioId) {
  return db.prepare(`
    UPDATE notificaciones
    SET leida = 1
    WHERE usuario_id = ? AND leida = 0
  `).run(usuarioId);
}

module.exports = {
  listarNotificaciones,
  obtenerNotificacion,
  contarNoLeidas,
  crearNotificacion,
  marcarLeida,
  marcarTodasLeidas
};