import api from './api';

export async function reportarIncidencia(datos) {
  const { data } = await api.post('/incidencias', datos);
  return data;
}

export async function listarMisIncidencias() {
  const { data } = await api.get('/incidencias/mias');
  return data;
}

export async function listarIncidencias(estado = '') {
  const { data } = await api.get('/incidencias', {
    params: estado ? { estado } : {},
  });
  return data;
}

export async function actualizarIncidencia(id, datos) {
  const { data } = await api.patch(`/incidencias/${id}`, datos);
  return data;
}
