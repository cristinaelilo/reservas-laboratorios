const cron = require('node-cron');
const reservasRepo = require('../repositories/reservas.repo');
const { aFecha, aHora } = require('../services/reservas.validaciones');

const procesarReservasVencidas = (ahora = new Date()) => {
    const fechaHoy = aFecha(ahora);
    const horaActual = aHora(ahora);
    const actualizadas = reservasRepo.finalizarVencidas(fechaHoy, horaActual);

    if (actualizadas > 0) {
        console.log(`[CRON] ${actualizadas} reserva(s) aprobada(s) pasaron a FINALIZADA (${fechaHoy} ${horaActual})`);
    }

    return actualizadas;
};

const iniciarCronReservas = () => {
    // Ejecución inicial al levantar el servidor
    procesarReservasVencidas();

    // Revisión periódica cada minuto
    cron.schedule('* * * * *', () => {
        try {
            procesarReservasVencidas();
        } catch (error) {
            console.error('[CRON] Error al actualizar reservas vencidas:', error);
        }
    });

    console.log('[CRON] Tarea programada de finalización de reservas activa (cada 1 minuto)');
};

module.exports = { iniciarCronReservas, procesarReservasVencidas };