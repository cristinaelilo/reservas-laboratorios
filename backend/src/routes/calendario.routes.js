const express = require('express');
const db = require('../db/connection');
const verificarToken = require('../middlewares/auth.middleware');
const disponibilidad = require('../repositories/disponibilidad.repo');

const router = express.Router();

router.use(verificarToken);

function formatearFecha(fecha) {
  return fecha.toISOString().slice(0, 10);
}

router.get('/', (req, res) => {
  try {
    const laboratorioId = Number(req.query.laboratorio_id);
    const inicio = req.query.inicio;

    if (!Number.isSafeInteger(laboratorioId) || laboratorioId <= 0) {
      return res.status(400).json({
        mensaje: 'Laboratorio inválido'
      });
    }

    if (
      typeof inicio !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(inicio)
    ) {
      return res.status(400).json({
        mensaje: 'Fecha inválida'
      });
    }

    const fechaInicio = new Date(`${inicio}T00:00:00Z`);

    if (
      Number.isNaN(fechaInicio.getTime()) ||
      formatearFecha(fechaInicio) !== inicio ||
      fechaInicio.getUTCDay() !== 1
    ) {
      return res.status(400).json({
        mensaje: 'La fecha debe corresponder a un lunes válido'
      });
    }

    const laboratorio = db.prepare(`
      SELECT id, nombre, capacidad, estado
      FROM laboratorios
      WHERE id = ?
    `).get(laboratorioId);

    if (!laboratorio) {
      return res.status(404).json({
        mensaje: 'Laboratorio no encontrado'
      });
    }

    const dias = [];

    for (let i = 0; i < 7; i++) {
      const fecha = new Date(fechaInicio);

      fecha.setUTCDate(fecha.getUTCDate() + i);

      const fechaTexto = formatearFecha(fecha);
      const horarios = disponibilidad.horariosDelDia(
        laboratorioId,
        i + 1
      );

      const franjas = horarios.map(horario => {
        const bloqueos = disponibilidad.bloqueosQueSeCruzan(
          laboratorioId,
          fechaTexto,
          horario.hora_inicio,
          horario.hora_fin
        );

        const reservaCompleta = db.prepare(`
          SELECT r.id
          FROM reservas r
          JOIN horarios h ON h.id = r.horario_id
          WHERE r.laboratorio_id = ?
            AND r.fecha = ?
            AND r.tipo = 'LABORATORIO'
            AND r.estado = 'APROBADA'
            AND h.hora_inicio < ?
            AND h.hora_fin > ?
          LIMIT 1
        `).get(
          laboratorioId,
          fechaTexto,
          horario.hora_fin,
          horario.hora_inicio
        );

        const puestosReservados = db.prepare(`
          SELECT COUNT(DISTINCT r.equipo_id) AS total
          FROM reservas r
          JOIN horarios h ON h.id = r.horario_id
          WHERE r.laboratorio_id = ?
            AND r.fecha = ?
            AND r.tipo = 'PUESTO'
            AND r.estado IN ('PENDIENTE', 'APROBADA')
            AND h.hora_inicio < ?
            AND h.hora_fin > ?
        `).get(
          laboratorioId,
          fechaTexto,
          horario.hora_fin,
          horario.hora_inicio
        ).total;

        let estado = 'LIBRE';
        let detalle = 'Horario sin reservas activas';

        if (laboratorio.estado === 'MANTENIMIENTO') {
          estado = 'BLOQUEADO';
          detalle = 'Laboratorio en mantenimiento';

        } else if (bloqueos.length > 0) {
          estado = 'BLOQUEADO';
          detalle = bloqueos[0].motivo || bloqueos[0].tipo;

        } else if (reservaCompleta) {
          estado = 'RESERVADO';
          detalle = 'Reserva completa del laboratorio';

        } else if (puestosReservados > 0) {
          estado = 'PARCIAL';
          detalle = `${puestosReservados} puestos reservados`;
        }

        return {
          horario_id: horario.id,
          hora_inicio: horario.hora_inicio,
          hora_fin: horario.hora_fin,
          estado,
          detalle,
          puestos_reservados: puestosReservados
        };
      });

      dias.push({
        fecha: fechaTexto,
        dia_semana: i + 1,
        horarios: franjas
      });
    }

    res.json({
      laboratorio,
      inicio,
      fin: dias[6].fecha,
      dias
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'No se pudo consultar el calendario'
    });
  }
});

module.exports = router;