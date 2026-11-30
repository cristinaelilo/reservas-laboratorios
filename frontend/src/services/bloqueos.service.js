import api from './api';

export const bloqueosService = {
    listar: async (filtros = {}) => {
        const params = {};
        if (filtros.laboratorio_id && filtros.laboratorio_id !== 'todos') {
            params.laboratorio_id = filtros.laboratorio_id;
        }
        if (filtros.fecha) {
            params.fecha = filtros.fecha;
        }
        const { data } = await api.get('/bloqueos', { params });
        return data;
    },

    crear: async (bloqueo) => {
        const { data } = await api.post('/bloqueos', bloqueo);
        return data;
    },

    actualizar: async (id, datos) => {
        const { data } = await api.put(`/bloqueos/${id}`, datos);
        return data;
    },

    eliminar: async (id) => {
        await api.delete(`/bloqueos/${id}`);
    },
};