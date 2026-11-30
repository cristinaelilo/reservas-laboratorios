import api from './api';

export async function listarNotificaciones() {
  const { data } = await api.get('/notificaciones');
  return data;
}

export async function contarNoLeidas() {
  const { data } = await api.get('/notificaciones/no-leidas');
  return data;
}

export async function marcarLeida(id) {
  const { data } = await api.patch(`/notificaciones/${id}/leida`);
  return data;
}

export async function marcarTodasLeidas() {
  const { data } = await api.patch('/notificaciones/leer-todas');
  return data;
}