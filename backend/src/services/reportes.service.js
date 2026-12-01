const reportesRepo = require('../repositories/reportes.repo');
const { fechaValida } = require('./reservas.validaciones');

const error = (status, mensaje) => Object.assign(new Error(mensaje), { status });

const validarRangoFechas = (desde, hasta) => {
    if (desde && !fechaValida(desde)) {
        throw error(400, 'La fecha inicial (desde) no es válida. Usa AAAA-MM-DD');
    }
    if (hasta && !fechaValida(hasta)) {
        throw error(400, 'La fecha final (hasta) no es válida. Usa AAAA-MM-DD');
    }
    if (desde && hasta && desde > hasta) {
        throw error(400, 'La fecha inicial no puede ser mayor que la fecha final');
    }
};

const obtenerOcupacion = ({ desde = null, hasta = null } = {}) => {
    validarRangoFechas(desde, hasta);
    const filas = reportesRepo.ocupacionPorLaboratorio({ desde, hasta });
    const totalGlobal = filas.reduce((acc, f) => acc + f.total_reservas, 0);

    return filas.map((f) => ({
        ...f,
        participacion_pct: totalGlobal > 0 ? Math.round((f.total_reservas / totalGlobal) * 100) : 0,
    }));
};

const obtenerEquiposConMasIncidencias = ({ limite = 10 } = {}) => {
    const n = Number(limite);
    if (Number.isNaN(n) || n < 1 || n > 100) {
        throw error(400, 'El límite debe estar entre 1 y 100');
    }
    return reportesRepo.equiposConMasIncidencias({ limite: n });
};

const obtenerPanelReportes = ({ desde = null, hasta = null, limite = 10 } = {}) => ({
    resumen: reportesRepo.resumenGeneral(),
    ocupacion: obtenerOcupacion({ desde, hasta }),
    equipos_incidencias: obtenerEquiposConMasIncidencias({ limite }),
});

module.exports = {
    obtenerOcupacion,
    obtenerEquiposConMasIncidencias,
    obtenerPanelReportes,
};