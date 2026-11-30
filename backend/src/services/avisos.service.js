// Avisos internos: arma el mensaje y usa el servicio de notificaciones (D7).
// Un fallo al avisar nunca debe deshacer lo que ya se guardó (la solicitud o la incidencia):
// solo se registra en la consola.
const notificaciones = require('./notificaciones.service');
const usuariosRepo = require('../repositories/usuarios.repo');

const avisarUsuario = (usuarioId, mensaje, { reserva_id = null, incidencia_id = null } = {}) => {
  try {
    notificaciones.crearNotificacion({ usuario_id: usuarioId, mensaje, reserva_id, incidencia_id });
  } catch (e) {
    console.error('No se pudo crear la notificación:', e.message);
  }
};

// Avisa a todos los administradores activos
const avisarAdministradores = (mensaje, ids = {}) => {
  try {
    usuariosRepo
      .listar({ rol: 'ADMIN' })
      .filter((u) => u.activo === 1)
      .forEach((u) => avisarUsuario(u.id, mensaje, ids));
  } catch (e) {
    console.error('No se pudo avisar a los administradores:', e.message);
  }
};

module.exports = { avisarUsuario, avisarAdministradores };
