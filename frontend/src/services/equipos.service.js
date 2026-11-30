import api from './api';

export async function listarEquipos() {
  const { data } = await api.get('/equipos');
  return data;
}

export async function obtenerEquipo(id) {
  const { data } = await api.get(`/equipos/${id}`);
  return data;
}

export async function crearEquipo(datos) {
  const { data } = await api.post('/equipos', datos);
  return data;
}

export async function actualizarEquipo(id, datos) {
  const { data } = await api.put(`/equipos/${id}`, datos);
  return data;
}

export async function eliminarEquipo(id) {
  const { data } = await api.delete(`/equipos/${id}`);
  return data;
}