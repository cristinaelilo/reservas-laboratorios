import api from './api';

export const horariosService = {
    listarPorLaboratorio: async (laboratorioId) => {
        const { data } = await api.get('/horarios', {
            params: { laboratorio_id: laboratorioId },
        });
        return data;
    },

    crear: async (horario) => {
        const { data } = await api.post('/horarios', horario);
        return data;
    },

    actualizar: async (id, datos) => {
        const { data } = await api.put(`/horarios/${id}`, datos);
        return data;
    },

    eliminar: async (id) => {
        await api.delete(`/horarios/${id}`);
    },
};