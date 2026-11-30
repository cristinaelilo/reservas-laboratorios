// Reserva de puesto del Estudiante (B8). Se confirma automáticamente (APROBADA) si pasa las validaciones.
const reservasRepo = require('../repositories/reservas.repo');
const { validarReserva, aFecha, aHora } = require('./reservas.validaciones');

const error = (status, mensaje) => Object.assign(new Error(mensaje), { status });

const MAX_MOTIVO = 500;
const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

/**
 * Crea una reserva de puesto individual para un estudiante con confirmación automática.
 * - usuario: { id, rol }
 * - datos: { laboratorio_id, horario_id, equipo_id, fecha, motivo }
 * - opciones: { ahora } opcional para pruebas
 */
const reservarPuesto = (usuario, datos = {}, opciones = {}) => {
    const motivo = texto(datos.motivo);
    if (motivo.length > MAX_MOTIVO) {
        throw error(400, `El motivo no puede pasar de ${MAX_MOTIVO} caracteres`);
    }

    const laboratorio_id = Number(datos.laboratorio_id);
    const horario_id = Number(datos.horario_id);
    const equipo_id = Number(datos.equipo_id);

    // Valida laboratorio, franja, fecha/hora futura, bloqueos, solapamientos, equipo operativo y capacidad
    validarReserva(
        {
            usuario_id: usuario.id,
            rol: usuario.rol,
            laboratorio_id,
            horario_id,
            equipo_id,
            fecha: datos.fecha,
            tipo: 'PUESTO',
        },
        opciones
    );

    return reservasRepo.crear({
        usuario_id: usuario.id,
        laboratorio_id,
        horario_id,
        equipo_id,
        fecha: datos.fecha,
        tipo: 'PUESTO',
        asignatura: null,
        motivo: motivo || null,
        estado: 'APROBADA',
    });
};

const misReservas = (usuario) => reservasRepo.listarPorUsuario(usuario.id);

const cancelarReserva = (usuario, id, { ahora = new Date() } = {}) => {
    const reserva = reservasRepo.obtenerPorId(Number(id));
    if (!reserva) {
        throw error(404, 'Reserva no encontrada');
    }
    if (reserva.usuario_id !== usuario.id) {
        throw error(403, 'No puedes cancelar una reserva de otro usuario');
    }
    if (!['APROBADA', 'PENDIENTE'].includes(reserva.estado)) {
        throw error(409, `No se puede cancelar una reserva en estado ${reserva.estado}`);
    }

    const hoy = aFecha(ahora);
    if (reserva.fecha < hoy || (reserva.fecha === hoy && reserva.hora_inicio <= aHora(ahora))) {
        throw error(409, 'No se puede cancelar una reserva pasada o en curso');
    }

    return reservasRepo.actualizarEstado(reserva.id, 'CANCELADA');
};

module.exports = { reservarPuesto, misReservas, cancelarReserva };