// Solicitud de laboratorio completo del Docente (C8). Queda PENDIENTE hasta que el Administrador decida.
const reservasRepo = require('../repositories/reservas.repo');
const { validarReserva } = require('./reservas.validaciones');
const avisos = require('./avisos.service');

const error = (status, mensaje) => Object.assign(new Error(mensaje), { status });

const MAX_ASIGNATURA = 100;
const MAX_MOTIVO = 500;

const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

/**
 * usuario: { id, rol } (el que pone el middleware de autenticación)
 * datos: { laboratorio_id, horario_id, fecha, asignatura, motivo }
 * opciones: { ahora } solo para pruebas
 */
const solicitarLaboratorio = (usuario, datos = {}, opciones) => {
  const asignatura = texto(datos.asignatura);
  const motivo = texto(datos.motivo);

  const errores = [];
  if (!asignatura) errores.push('La asignatura es obligatoria');
  else if (asignatura.length > MAX_ASIGNATURA) errores.push(`La asignatura no puede pasar de ${MAX_ASIGNATURA} caracteres`);
  if (!motivo) errores.push('El motivo es obligatorio');
  else if (motivo.length > MAX_MOTIVO) errores.push(`El motivo no puede pasar de ${MAX_MOTIVO} caracteres`);
  if (errores.length) throw error(400, errores.join('. '));

  const laboratorio_id = Number(datos.laboratorio_id);
  const horario_id = Number(datos.horario_id);

  // Aplica todas las reglas de negocio (fecha, franja, bloqueos, rol, solapamientos...)
  validarReserva(
    { usuario_id: usuario.id, rol: usuario.rol, laboratorio_id, horario_id, fecha: datos.fecha, tipo: 'LABORATORIO', equipo_id: null },
    opciones
  );

  const reserva = reservasRepo.crear({
    usuario_id: usuario.id,
    laboratorio_id,
    horario_id,
    fecha: datos.fecha,
    tipo: 'LABORATORIO',
    asignatura,
    motivo,
    estado: 'PENDIENTE',
  });

  // Nueva solicitud: avisa a los administradores
  avisos.avisarAdministradores(
    `Nueva solicitud de ${reserva.usuario_nombre}: ${reserva.laboratorio_nombre}, ${reserva.fecha} de ${reserva.hora_inicio} a ${reserva.hora_fin} (${reserva.asignatura})`,
    { reserva_id: reserva.id }
  );

  return reserva;
};

const misReservas = (usuario) => reservasRepo.listarPorUsuario(usuario.id);

module.exports = { solicitarLaboratorio, misReservas };