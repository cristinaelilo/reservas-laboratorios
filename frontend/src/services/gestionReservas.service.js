import api from './api';

export async function listarSolicitudes() {
  const { data } = await api.get('/gestion-reservas');
  return data;
}

export async function resolverSolicitud(id, datos) {
  const { data } = await api.patch(
    `/gestion-reservas/${id}/estado`,
    datos
  );

  return data;
}