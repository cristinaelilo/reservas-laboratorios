
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import PanelBase from '../components/PanelBase';
import { opcionesAdmin } from './menuAdmin';

import { listarSolicitudes } from '../services/gestionReservas.service';
import { listarLaboratorios } from '../services/laboratoriosService';
import { obtenerReportes } from '../services/reportes.service';

export default function AdminLayout() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  const [reportes, setReportes] = useState(null);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargarDatos() {
      try {
        setCargando(true);
        setError('');

        const [datosLaboratorios, datosSolicitudes, datosReportes] =
          await Promise.all([
            listarLaboratorios(),
            listarSolicitudes(),
            obtenerReportes()
          ]);

        setLaboratorios(datosLaboratorios);
        setSolicitudes(datosSolicitudes);
        setReportes(datosReportes);
      } catch (e) {
        setError(
          e.response?.data?.mensaje ||
          'No se pudo cargar la informacion del panel'
        );
      } finally {
        setCargando(false);
      }
    }

    cargarDatos();
  }, []);

  const solicitudesDocentes = solicitudes.filter(
    solicitud => solicitud.tipo === 'LABORATORIO'
  );

  const laboratoriosDisponibles = laboratorios.filter(
    laboratorio => laboratorio.estado === 'DISPONIBLE'
  ).length;

  const reservasTotales =
    reportes?.resumen?.reservas?.total ?? 0;

  const solicitudesPendientes = solicitudesDocentes.filter(
    solicitud => solicitud.estado === 'PENDIENTE'
  ).length;

  const reservasAprobadas = solicitudesDocentes.filter(
    solicitud => solicitud.estado === 'APROBADA'
  ).length;

  const indicadores = [
    {
      nombre: 'Laboratorios disponibles',
      valor: laboratoriosDisponibles,
      icono: '▣',
      color: 'color-0'
    },
    {
      nombre: 'Reservas totales',
      valor: reservasTotales,
      icono: '▦',
      color: 'color-1'
    },
    {
      nombre: 'Solicitudes pendientes',
      valor: solicitudesPendientes,
      icono: '◷',
      color: 'color-2'
    },
    {
      nombre: 'Reservas aprobadas',
      valor: reservasAprobadas,
      icono: '✓',
      color: 'color-3'
    }
  ];

  const solicitudesRecientes = [...solicitudesDocentes]
    .sort((a, b) => {
      const fechaA = a.creada_en
        ? new Date(a.creada_en).getTime()
        : Number(a.id);

      const fechaB = b.creada_en
        ? new Date(b.creada_en).getTime()
        : Number(b.id);

      return fechaB - fechaA;
    })
    .slice(0, 5);

  function mostrarFecha(fecha) {
    if (!fecha) return 'Sin fecha';

    const partes = fecha.split('-');

    if (partes.length === 3) {
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return fecha;
  }

  function mostrarEstado(estado) {
    const estados = {
      PENDIENTE: 'Pendiente',
      APROBADA: 'Aprobada',
      RECHAZADA: 'Rechazada',
      FINALIZADA: 'Finalizada',
      CANCELADA: 'Cancelada'
    };

    return estados[estado] || estado;
  }

  return (
    <PanelBase
      titulo="Aqui tienes el resumen operativo de los laboratorios."
      opciones={opcionesAdmin}
    >

      <section className="lab-indicadores">

        {indicadores.map((indicador, index) => (
          <article className="lab-indicador" key={indicador.nombre}>

            <div className={`lab-indicador-icono ${indicador.color}`}>
              {indicador.icono}
            </div>

            <div>
              <strong>
                {cargando ? '...' : indicador.valor}
              </strong>

              <p>{indicador.nombre}</p>
            </div>

          </article>
        ))}

      </section>

      {error && (
        <div className="lab-panel-error">
          {error}
        </div>
      )}

      <section className="lab-solicitudes">

        <div className="lab-solicitudes-header">

          <div>
            <h2>Solicitudes recientes</h2>
            <p>Actividad que requiere tu atencion.</p>
          </div>

          <Link
            to="/admin/reservas"
            className="lab-ver-todas"
          >
            Ver todas
          </Link>

        </div>

        {cargando ? (
          <div className="lab-solicitudes-vacio">
            Cargando solicitudes...
          </div>
        ) : solicitudesRecientes.length === 0 ? (
          <div className="lab-solicitudes-vacio">
            No hay solicitudes de docentes registradas.
          </div>
        ) : (
          <div className="lab-tabla-contenedor">

            <table className="lab-tabla-solicitudes">

              <thead>
                <tr>
                  <th>Docente</th>
                  <th>Laboratorio</th>
                  <th>Fecha</th>
                  <th>Horario</th>
                  <th>Estado</th>
                </tr>
              </thead>

              <tbody>
                {solicitudesRecientes.map(solicitud => (
                  <tr key={solicitud.id}>

                    <td>
                      <strong>{solicitud.usuario_nombre}</strong>
                    </td>

                    <td>{solicitud.laboratorio_nombre}</td>

                    <td>{mostrarFecha(solicitud.fecha)}</td>

                    <td>
                      {solicitud.hora_inicio} - {solicitud.hora_fin}
                    </td>

                    <td>
                      <span
                        className={`lab-estado lab-estado-${solicitud.estado?.toLowerCase()}`}
                      >
                        {mostrarEstado(solicitud.estado)}
                      </span>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </section>

    </PanelBase>
  );
}
