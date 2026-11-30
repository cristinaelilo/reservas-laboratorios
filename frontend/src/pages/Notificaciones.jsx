import { useEffect, useState } from 'react';
import PanelBase from '../components/PanelBase';
import { useAuth } from '../context/AuthContext';

import { opcionesAdmin } from '../layouts/menuAdmin';
import { opcionesDocente } from '../layouts/menuDocente';
import { opcionesEstudiante } from '../layouts/menuEstudiante';

import {
  listarNotificaciones,
  contarNoLeidas,
  marcarLeida,
  marcarTodasLeidas
} from '../services/notificaciones.service';

import './Notificaciones.css';

const menus = {
  ADMIN: opcionesAdmin,
  DOCENTE: opcionesDocente,
  ESTUDIANTE: opcionesEstudiante
};

export default function Notificaciones() {
  const { usuario } = useAuth();

  const [notificaciones, setNotificaciones] = useState([]);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState('todas');

  async function cargarNotificaciones() {
    try {
      const [datos, contador] = await Promise.all([
        listarNotificaciones(),
        contarNoLeidas()
      ]);

      setNotificaciones(datos);
      setTotal(contador.total);
      setError('');
    } catch (err) {
      setError(
        err.response?.data?.mensaje ||
        'No se pudieron cargar las notificaciones'
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarNotificaciones();
  }, []);

  async function leerNotificacion(id) {
    setProcesando(true);

    try {
      await marcarLeida(id);
      await cargarNotificaciones();
    } catch (err) {
      setError(
        err.response?.data?.mensaje ||
        'No se pudo actualizar la notificación'
      );
    } finally {
      setProcesando(false);
    }
  }

  async function leerTodas() {
    setProcesando(true);

    try {
      await marcarTodasLeidas();
      await cargarNotificaciones();
    } catch (err) {
      setError(
        err.response?.data?.mensaje ||
        'No se pudieron actualizar las notificaciones'
      );
    } finally {
      setProcesando(false);
    }
  }

  const notificacionesFiltradas = notificaciones.filter(n => {
    if (filtro === 'no-leidas') return n.leida === 0;
    if (filtro === 'leidas') return n.leida === 1;
    return true;
  });

  return (
    <PanelBase
      opciones={menus[usuario.rol]}
      saludo={false}
    >
      <section className="notif-pagina">

        <div className="notif-encabezado">
          <div>
            <h1>Notificaciones</h1>
            <p>
              Consulta las novedades de tus reservas,
              incidencias y actividades.
            </p>
          </div>

          <button
            className="notif-boton"
            onClick={leerTodas}
            disabled={procesando || cargando || total === 0}
          >
            Marcar todas como leídas
          </button>
        </div>

        <div className="notif-resumen">

          <article className="notif-indicador">
            <span>Total de notificaciones</span>
            <strong>{notificaciones.length}</strong>
          </article>

          <article className="notif-indicador">
            <span>No leídas</span>
            <strong>{total}</strong>
          </article>

          <article className="notif-indicador">
            <span>Leídas</span>
            <strong>
              {notificaciones.filter(n => n.leida === 1).length}
            </strong>
          </article>

        </div>

        <div className="notif-filtros">

          <button
            className={filtro === 'todas' ? 'notif-activo' : ''}
            onClick={() => setFiltro('todas')}
          >
            Todas
          </button>

          <button
            className={filtro === 'no-leidas' ? 'notif-activo' : ''}
            onClick={() => setFiltro('no-leidas')}
          >
            No leídas ({total})
          </button>

          <button
            className={filtro === 'leidas' ? 'notif-activo' : ''}
            onClick={() => setFiltro('leidas')}
          >
            Leídas
          </button>

        </div>

        {error && (
          <div className="notif-error" role="alert">
            {error}
            <button
              onClick={cargarNotificaciones}
              disabled={procesando}
            >
              Reintentar
            </button>
          </div>
        )}

        {cargando ? (
          <div className="notif-vacio">
            Cargando notificaciones...
          </div>
        ) : notificacionesFiltradas.length === 0 ? (
          <div className="notif-vacio">
            <h3>No hay notificaciones</h3>
            <p>No tienes notificaciones en esta categoría.</p>
          </div>
        ) : (
          <div className="notif-lista">

            {notificacionesFiltradas.map(n => (
              <article
                key={n.id}
                className={`notif-tarjeta ${
                  n.leida === 0 ? 'notif-pendiente' : ''
                }`}
              >

                <div className="notif-icono">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                    <path d="M10 21h4" />
                  </svg>
                </div>

                <div className="notif-contenido">

                  <div className="notif-titulo">
                    <h3>
                      {n.reserva_id
                        ? 'Actualización de reserva'
                        : n.incidencia_id
                          ? 'Actualización de incidencia'
                          : 'Notificación del sistema'}
                    </h3>

                    <span
                      className={`notif-etiqueta ${
                        n.leida === 0 ? 'nueva' : 'leida'
                      }`}
                    >
                      {n.leida === 0 ? 'Nueva' : 'Leída'}
                    </span>
                  </div>

                  <p>{n.mensaje}</p>
                  <small>{n.creada_en}</small>

                </div>

                {n.leida === 0 && (
                  <button
                    className="notif-leer"
                    disabled={procesando}
                    onClick={() => leerNotificacion(n.id)}
                  >
                    Marcar como leída
                  </button>
                )}

              </article>
            ))}

          </div>
        )}

      </section>
    </PanelBase>
  );
}