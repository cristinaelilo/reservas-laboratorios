const repo = require('../repositories/notificaciones.repo');

function generarError(status, mensaje) {
  const error = new Error(mensaje);
  error.status = status;
  throw error;
}

// Listar las notificaciones del usuario
function listarNotificaciones(usuarioId) {
  return repo.listarNotificaciones(usuarioId);
}

// Obtener la cantidad de notificaciones pendientes
function contarNoLeidas(usuarioId) {
  return {
    total: repo.contarNoLeidas(usuarioId)
  };
}

// Crear una notificacion desde otros servicios
function crearNotificacion(datos) {
  const usuarioId = Number(datos.usuario_id);

  if (!Number.isSafeInteger(usuarioId) || usuarioId <= 0) {
    generarError(400, 'Usuario invalido');
  }

  if (
    typeof datos.mensaje !== 'string' ||
    !datos.mensaje.trim()
  ) {
    generarError(400, 'El mensaje es obligatorio');
  }

  return repo.crearNotificacion({
    usuario_id: usuarioId,
    mensaje: datos.mensaje.trim(),
    reserva_id: datos.reserva_id ?? null,
    incidencia_id: datos.incidencia_id ?? null
  });
}

// Marcar una notificacion como leida
function marcarLeida(id, usuarioId) {
  const notificacionId = Number(id);

  if (
    !Number.isSafeInteger(notificacionId) ||
    notificacionId <= 0
  ) {
    generarError(400, 'ID de notificacion invalido');
  }

  const notificacion = repo.obtenerNotificacion(
    notificacionId,
    usuarioId
  );

  if (!notificacion) {
    generarError(404, 'Notificacion no encontrada');
  }

  repo.marcarLeida(notificacionId, usuarioId);

  return {
    mensaje: 'Notificacion marcada como leida',
    notificacion: repo.obtenerNotificacion(
      notificacionId,
      usuarioId
    )
  };
}

// Marcar todas las notificaciones como leidas
function marcarTodasLeidas(usuarioId) {
  const resultado = repo.marcarTodasLeidas(usuarioId);

  return {
    mensaje: 'Notificaciones marcadas como leidas',
    actualizadas: resultado.changes
  };
}

module.exports = {
  listarNotificaciones,
  contarNoLeidas,
  crearNotificacion,
  marcarLeida,
  marcarTodasLeidas
};