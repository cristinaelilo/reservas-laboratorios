import { useEffect, useState } from 'react';
import PanelBase from '../../components/PanelBase';
import { opcionesAdmin } from '../../layouts/menuAdmin';

import {
  listarSolicitudes,
  resolverSolicitud
} from '../../services/gestionReservas.service';

import './Reservas.css';

export default function Reservas() {
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [filtro, setFiltro] = useState('TODAS');
  const [busqueda, setBusqueda] = useState('');
  const [seleccionada, setSeleccionada] = useState(null);
  const [accion, setAccion] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [errorModal, setErrorModal] = useState('');

  async function cargarReservas() {
    setCargando(true);

    try {
      const datos = await listarSolicitudes();
      setReservas(datos);
      setError('');
    } catch (e) {
      setError(
        e.response?.data?.mensaje ||
        'No se pudieron cargar las reservas'
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarReservas();
  }, []);

  function abrirModal(reserva, estado) {
    setSeleccionada(reserva);
    setAccion(estado);
    setMensaje('');
    setErrorModal('');
    setExito('');
  }

  function cerrarModal() {
    if (procesando) return;

    setSeleccionada(null);
    setMensaje('');
    setErrorModal('');
  }

  async function confirmarAccion(e) {
    e.preventDefault();

    if (accion === 'RECHAZADA' && !mensaje.trim()) {
      setErrorModal('Ingrese el motivo del rechazo');
      return;
    }

    setProcesando(true);
    setErrorModal('');

    try {
      const resultado = await resolverSolicitud(
        seleccionada.id,
        {
          estado: accion,
          mensaje_admin: mensaje.trim()
        }
      );

      setExito(resultado.mensaje);
      setSeleccionada(null);
      setMensaje('');

      await cargarReservas();

    } catch (e) {
      setErrorModal(
        e.response?.data?.mensaje ||
        'No se pudo procesar la solicitud'
      );
    } finally {
      setProcesando(false);
    }
  }

  const pendientes = reservas.filter(
    r => r.estado === 'PENDIENTE'
  ).length;

  const aprobadas = reservas.filter(
    r => r.estado === 'APROBADA'
  ).length;

  const rechazadas = reservas.filter(
    r => r.estado === 'RECHAZADA'
  ).length;

  const reservasFiltradas = reservas.filter(reserva => {
    const coincideEstado =
      filtro === 'TODAS' || reserva.estado === filtro;

    const texto = `
      ${reserva.usuario_nombre}
      ${reserva.laboratorio_nombre}
      ${reserva.asignatura || ''}
    `.toLowerCase();

    return coincideEstado &&
      texto.includes(busqueda.toLowerCase().trim());
  });

  return (
    <PanelBase opciones={opcionesAdmin} saludo={false}>

      <section className="res-pagina">

        <header className="res-encabezado">
          <div>
            <h1>Gestión de reservas</h1>
            <p>
              Revisa y administra las solicitudes
              de los docentes.
            </p>
          </div>

          <button
            className="res-boton res-primario"
            onClick={cargarReservas}
            disabled={cargando}
          >
            Actualizar
          </button>
        </header>

        <div className="res-indicadores">

          <article className="res-indicador">
            <span>Total de solicitudes</span>
            <strong>{reservas.length}</strong>
          </article>

          <article className="res-indicador">
            <span>Pendientes</span>
            <strong className="res-texto-pendiente">
              {pendientes}
            </strong>
          </article>

          <article className="res-indicador">
            <span>Aprobadas</span>
            <strong className="res-texto-aprobado">
              {aprobadas}
            </strong>
          </article>

          <article className="res-indicador">
            <span>Rechazadas</span>
            <strong className="res-texto-rechazado">
              {rechazadas}
            </strong>
          </article>

        </div>

        <div className="res-filtros">

          <input
            type="search"
            placeholder="Buscar docente, laboratorio o asignatura"
            aria-label="Buscar solicitudes"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />

          <select
            aria-label="Filtrar por estado"
            value={filtro}
            onChange={e => setFiltro(e.target.value)}
          >
            <option value="TODAS">Todos los estados</option>
            <option value="PENDIENTE">Pendientes</option>
            <option value="APROBADA">Aprobadas</option>
            <option value="RECHAZADA">Rechazadas</option>
            <option value="CANCELADA">Canceladas</option>
            <option value="FINALIZADA">Finalizadas</option>
          </select>

        </div>

        {exito && (
          <div className="res-exito" role="status">
            {exito}
          </div>
        )}

        {error && (
          <div className="res-error" role="alert">
            {error}
          </div>
        )}

        {cargando ? (
          <div className="res-vacio">
            Cargando solicitudes...
          </div>
        ) : error ? (
          <div className="res-vacio">
            No se pudieron mostrar las solicitudes.
          </div>
        ) : reservasFiltradas.length === 0 ? (
          <div className="res-vacio">
            No se encontraron solicitudes.
          </div>
        ) : (
          <div className="res-listado">

            {reservasFiltradas.map(reserva => (

              <article
                className="res-tarjeta"
                key={reserva.id}
              >

                <div className="res-tarjeta-cabecera">

                  <div>
                    <h3>{reserva.laboratorio_nombre}</h3>
                    <p>{reserva.usuario_nombre}</p>
                  </div>

                  <span
                    className={
                      `res-estado ${reserva.estado.toLowerCase()}`
                    }
                  >
                    {reserva.estado}
                  </span>

                </div>

                <div className="res-detalles">

                  <div>
                    <span>Asignatura</span>
                    <strong>{reserva.asignatura}</strong>
                  </div>

                  <div>
                    <span>Fecha</span>
                    <strong>{reserva.fecha}</strong>
                  </div>

                  <div>
                    <span>Horario</span>
                    <strong>
                      {reserva.hora_inicio} - {reserva.hora_fin}
                    </strong>
                  </div>

                </div>

                <div className="res-motivo">
                  <strong>Motivo de la solicitud</strong>
                  <p>{reserva.motivo}</p>
                </div>

                {reserva.mensaje_admin && (
                  <div className="res-mensaje-admin">
                    <strong>Mensaje del administrador</strong>
                    <p>{reserva.mensaje_admin}</p>
                  </div>
                )}

                {reserva.estado === 'PENDIENTE' && (

                  <div className="res-acciones">

                    <button
                      className="res-boton res-rechazar"
                      onClick={() =>
                        abrirModal(reserva, 'RECHAZADA')
                      }
                    >
                      Rechazar
                    </button>

                    <button
                      className="res-boton res-primario"
                      onClick={() =>
                        abrirModal(reserva, 'APROBADA')
                      }
                    >
                      Aprobar
                    </button>

                  </div>

                )}

              </article>

            ))}

          </div>
        )}

      </section>

      {seleccionada && (

        <div className="res-fondo">

          <form
            className="res-modal"
            onSubmit={confirmarAccion}
            role="dialog"
            aria-modal="true"
            aria-labelledby="res-modal-titulo"
          >

            <h2 id="res-modal-titulo">
              {accion === 'APROBADA'
                ? 'Aprobar solicitud'
                : 'Rechazar solicitud'}
            </h2>

            <p>
              {seleccionada.laboratorio_nombre}
            </p>

            <p>
              Docente: {seleccionada.usuario_nombre}
            </p>

            <label htmlFor="mensajeAdmin">
              {accion === 'RECHAZADA'
                ? 'Motivo del rechazo'
                : 'Mensaje para el docente (opcional)'}
            </label>

            <textarea
              id="mensajeAdmin"
              rows={4}
              maxLength={500}
              value={mensaje}
              required={accion === 'RECHAZADA'}
              disabled={procesando}
              onChange={e => setMensaje(e.target.value)}
              placeholder="Escribe un mensaje..."
            />

            {errorModal && (
              <div className="res-error" role="alert">
                {errorModal}
              </div>
            )}

            <div className="res-acciones">

              <button
                type="button"
                className="res-boton res-secundario"
                onClick={cerrarModal}
                disabled={procesando}
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={procesando}
                className={
                  `res-boton ${
                    accion === 'APROBADA'
                      ? 'res-primario'
                      : 'res-rechazar'
                  }`
                }
              >
                {procesando
                  ? 'Procesando...'
                  : 'Confirmar'}
              </button>

            </div>

          </form>

        </div>

      )}

    </PanelBase>
  );
}