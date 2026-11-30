import api from './api';

export async function crearReservaPuesto(datos) {
    const { data } = await api.post('/reservas', datos);
    return data;
}

export async function listarMisReservas() {
    const { data } = await api.get('/reservas/mias');
    return data;
}

export async function cancelarReserva(id) {
    const { data } = await api.patch(`/reservas/${id}/cancelar`);
    return data;
}

export async function consultarDisponibilidad(laboratorioId, fecha) {
    const { data } = await api.get('/disponibilidad', {
        params: { laboratorio_id: laboratorioId, fecha },
    });
    return data;
}

export async function listarEquiposPorLaboratorio(laboratorioId) {
    const { data } = await api.get('/equipos', {
        params: { laboratorio_id: laboratorioId },
    });
    return data;
}