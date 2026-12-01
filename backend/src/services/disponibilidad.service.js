// Consulta de disponibilidad: qué franjas de un laboratorio están libres, bloqueadas o reservadas en una fecha.
// La usan el formulario del Docente (C8), la reserva del Estudiante (B8) y el calendario (D10).
const labRepo = require('../repositories/laboratorios.repo');
const disp = require('../repositories/disponibilidad.repo');
const { fechaValida, diaSemana, aFecha, aHora } = require('./reservas.validaciones');

const error = (status, mensaje) => Object.assign(new Error(mensaje), { status });

/**
 * Estado de cada franja:
 *  LIBRE          se puede reservar
 *  RESERVADA      hay una reserva completa aprobada de un docente
 *  BLOQUEADA      hay un bloqueo (clase fija, mantenimiento, feriado)
 *  PASADA         la fecha o la hora ya pasó
 *  NO_DISPONIBLE  el laboratorio está en mantenimiento
 */
const consultar = (laboratorioId, fecha, { ahora = new Date() } = {}) => {
  if (!fechaValida(fecha)) throw error(400, 'La fecha no es válida. Usa el formato AAAA-MM-DD');

  const laboratorio = labRepo.obtenerPorId(Number(laboratorioId));
  if (!laboratorio) throw error(404, 'Laboratorio no encontrado');

  const hoy = aFecha(ahora);
  const horaActual = aHora(ahora);

  const franjas = disp.horariosDelDia(laboratorio.id, diaSemana(fecha)).map((h) => {
    const bloqueos = disp.bloqueosQueSeCruzan(laboratorio.id, fecha, h.hora_inicio, h.hora_fin);
    const puestosOcupados = disp.contarPuestosActivos(laboratorio.id, fecha, h.id);
    const equiposOcupados = disp.equiposOcupadosEnFranja(laboratorio.id, fecha, h.id);

    let estado = 'LIBRE';
    let detalle = null;

    if (laboratorio.estado !== 'DISPONIBLE') {
      estado = 'NO_DISPONIBLE';
    } else if (fecha < hoy || (fecha === hoy && h.hora_inicio <= horaActual)) {
      estado = 'PASADA';
    } else if (bloqueos.length) {
      estado = 'BLOQUEADA';
      detalle = bloqueos[0].motivo ? `${bloqueos[0].tipo}: ${bloqueos[0].motivo}` : bloqueos[0].tipo;
    } else if (disp.reservaCompletaAprobada(laboratorio.id, fecha, h.id)) {
      estado = 'RESERVADA';
      detalle = 'Laboratorio reservado por un docente';
    }

    return {
      horario_id: h.id,
      hora_inicio: h.hora_inicio,
      hora_fin: h.hora_fin,
      estado,
      detalle,
      puestos_ocupados: puestosOcupados,
      capacidad: laboratorio.capacidad,
      equipos_ocupados: equiposOcupados
    };
  });

  return {
    laboratorio: { id: laboratorio.id, nombre: laboratorio.nombre, estado: laboratorio.estado, capacidad: laboratorio.capacidad },
    fecha,
    franjas,
  };
};

module.exports = { consultar };