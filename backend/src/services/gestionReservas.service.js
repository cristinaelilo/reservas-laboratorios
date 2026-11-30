const repo = require('../repositories/gestionReservas.repo');
const disponibilidad = require('../repositories/disponibilidad.repo');
const laboratorios = require('../repositories/laboratorios.repo');
const notificaciones = require('./notificaciones.service');

const {
  aFecha,
  aHora,
  diaSemana
} = require('./reservas.validaciones');

function generarError(status, mensaje) {
  const error = new Error(mensaje);
  error.status = status;
  throw error;
}

function listarSolicitudes() {
  return repo.listarSolicitudes();
}

// Comprobar que el laboratorio sigue disponible
function validarAprobacion(reserva) {
  const laboratorio = laboratorios.obtenerPorId(
    reserva.laboratorio_id
  );

  if (!laboratorio || laboratorio.estado !== 'DISPONIBLE') {
    generarError(409, 'El laboratorio no está disponible');
  }

  const horario = disponibilidad.obtenerHorario(
    reserva.horario_id
  );

  if (
    !horario ||
    horario.laboratorio_id !== reserva.laboratorio_id ||
    horario.dia_semana !== diaSemana(reserva.fecha)
  ) {
    generarError(409, 'El horario de la reserva no es válido');
  }

  const ahora = new Date();
  const hoy = aFecha(ahora);

  if (
    reserva.fecha < hoy ||
    (
      reserva.fecha === hoy &&
      horario.hora_inicio <= aHora(ahora)
    )
  ) {
    generarError(409, 'No se puede aprobar una reserva pasada');
  }

  const bloqueos = disponibilidad.bloqueosQueSeCruzan(
    reserva.laboratorio_id,
    reserva.fecha,
    horario.hora_inicio,
    horario.hora_fin
  );

  if (bloqueos.length > 0) {
    generarError(409, 'El horario tiene un bloqueo activo');
  }

  if (repo.existeConflicto(reserva)) {
    generarError(
      409,
      'Existe otra reserva que coincide con este horario'
    );
  }
}

// Aprobar o rechazar una solicitud
function resolverSolicitud(id, datos = {}) {
  const reservaId = Number(id);

  if (!Number.isSafeInteger(reservaId) || reservaId <= 0) {
    generarError(400, 'ID de reserva inválido');
  }

  const estado = datos.estado;

  if (!['APROBADA', 'RECHAZADA'].includes(estado)) {
    generarError(400, 'El estado debe ser APROBADA o RECHAZADA');
  }

  const mensaje = typeof datos.mensaje_admin === 'string'
    ? datos.mensaje_admin.trim()
    : '';

  if (mensaje.length > 500) {
    generarError(400, 'El mensaje no puede superar 500 caracteres');
  }

  if (estado === 'RECHAZADA' && !mensaje) {
    generarError(400, 'Debe ingresar el motivo del rechazo');
  }

  return repo.transaccion(() => {
    const reserva = repo.obtenerSolicitud(reservaId);

    if (!reserva || reserva.tipo !== 'LABORATORIO') {
      generarError(404, 'Solicitud no encontrada');
    }

    if (reserva.estado !== 'PENDIENTE') {
      generarError(409, 'La solicitud ya fue procesada');
    }

    if (estado === 'APROBADA') {
      validarAprobacion(reserva);
    }

    const actualizada = repo.actualizarEstado(
      reservaId,
      estado,
      mensaje || null
    );

    if (!actualizada) {
      generarError(409, 'No se pudo actualizar la solicitud');
    }

    const accion = estado === 'APROBADA'
      ? 'aprobada'
      : 'rechazada';

    let mensajeNotificacion =
      `Tu solicitud de reserva del laboratorio ` +
      `${reserva.laboratorio_nombre} para el día ` +
      `${reserva.fecha} de ${reserva.hora_inicio} ` +
      `a ${reserva.hora_fin} ha sido ${accion}.`;

    if (mensaje) {
      mensajeNotificacion += ` Mensaje del administrador: ${mensaje}`;
    }

    // Enviar una notificacion al docente
    notificaciones.crearNotificacion({
      usuario_id: reserva.usuario_id,
      reserva_id: reserva.id,
      mensaje: mensajeNotificacion
    });

    return {
      mensaje: `Solicitud ${accion} correctamente`,
      reserva: actualizada
    };
  });
}

module.exports = {
  listarSolicitudes,
  resolverSolicitud
};