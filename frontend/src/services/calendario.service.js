import api from './api';

// Consultar los horarios de un laboratorio durante una semana
export async function consultarCalendario(laboratorioId, inicio) {
  const { data } = await api.get('/calendario', {
    params: {
      laboratorio_id: laboratorioId,
      inicio
    }
  });

  return data;
}