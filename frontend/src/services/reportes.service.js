import api from './api';

export async function obtenerReportes({ desde = '', hasta = '', limite = 10 } = {}) {
    const params = { limite };
    if (desde) params.desde = desde;
    if (hasta) params.hasta = hasta;

    const { data } = await api.get('/reportes', { params });
    return data;
}