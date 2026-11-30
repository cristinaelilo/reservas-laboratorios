import api from './api';

export async function solicitarLaboratorio(datos) {
  const { data } = await api.post('/solicitudes', datos);
  return data;
}

export async function listarMisSolicitudes() {
  const { data } = await api.get('/solicitudes/mias');
  return data;
}

export async function consultarDisponibilidad(laboratorioId, fecha) {
  const { data } = await api.get('/disponibilidad', {
    params: { laboratorio_id: laboratorioId, fecha },
  });
  return data;
}
