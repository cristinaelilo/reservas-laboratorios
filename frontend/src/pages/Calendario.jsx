import { useEffect, useState } from 'react';

import PanelBase from '../components/PanelBase';
import { useAuth } from '../context/AuthContext';

import { opcionesAdmin } from '../layouts/menuAdmin';
import { opcionesDocente } from '../layouts/menuDocente';
import { opcionesEstudiante } from '../layouts/menuEstudiante';

import { listarLaboratorios } from '../services/laboratoriosService';
import { consultarCalendario } from '../services/calendario.service';

import './Calendario.css';

const menus = {
  ADMIN: opcionesAdmin,
  DOCENTE: opcionesDocente,
  ESTUDIANTE: opcionesEstudiante
};

const nombresDias = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo'
];

const estados = {
  LIBRE: 'Libre',
  RESERVADO: 'Reservado',
  BLOQUEADO: 'Bloqueado',
  PARCIAL: 'Ocupación parcial'
};

function obtenerLunes(fecha) {
  const resultado = new Date(fecha);
  const dia = resultado.getDay();

  resultado.setDate(
    resultado.getDate() - ((dia + 6) % 7)
  );

  resultado.setHours(12, 0, 0, 0);

  return resultado;
}

function fechaISO(fecha) {
  const anio = fecha.getFullYear();

  const mes = String(
    fecha.getMonth() + 1
  ).padStart(2, '0');

  const dia = String(
    fecha.getDate()
  ).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
}

function mostrarFecha(fecha) {
  return new Date(
    `${fecha}T12:00:00`
  ).toLocaleDateString('es-EC', {
    day: 'numeric',
    month: 'short'
  });
}

export default function Calendario() {
  const { usuario } = useAuth();

  const [laboratorios, setLaboratorios] = useState([]);
  const [laboratorioId, setLaboratorioId] = useState('');

  const [semana, setSemana] = useState(
    () => obtenerLunes(new Date())
  );

  const [calendario, setCalendario] = useState(null);
  const [cargandoLabs, setCargandoLabs] = useState(true);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [errorLabs, setErrorLabs] = useState('');
  const [recarga, setRecarga] = useState(0);

  const inicio = fechaISO(semana);

  const ultimoDia = new Date(semana);
  ultimoDia.setDate(ultimoDia.getDate() + 6);

  const fin = fechaISO(ultimoDia);

  // Cargar los laboratorios
  useEffect(() => {
    let activo = true;

    listarLaboratorios()
      .then(datos => {
        if (!activo) return;

        setLaboratorios(datos);

        if (datos.length > 0) {
          setLaboratorioId(String(datos[0].id));
        }
      })
      .catch(e => {
        if (activo) {
          setErrorLabs(
            e.response?.data?.mensaje ||
            'No se pudieron cargar los laboratorios'
          );
        }
      })
      .finally(() => {
        if (activo) setCargandoLabs(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  // Consultar el calendario semanal
  useEffect(() => {
    if (!laboratorioId) return;

    let activo = true;

    consultarCalendario(laboratorioId, inicio)
      .then(datos => {
        if (!activo) return;

        setCalendario(datos);
        setError('');
      })
      .catch(e => {
        if (!activo) return;

        setCalendario(null);

        setError(
          e.response?.data?.mensaje ||
          'No se pudo cargar el calendario'
        );
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };

  }, [laboratorioId, inicio, recarga]);

  function cambiarSemana(cantidad) {
    const nuevaFecha = new Date(semana);

    nuevaFecha.setDate(
      nuevaFecha.getDate() + cantidad * 7
    );

    setCargando(true);
    setSemana(nuevaFecha);
  }

  function volverHoy() {
    const lunesActual = obtenerLunes(new Date());

    if (fechaISO(lunesActual) !== inicio) {
      setCargando(true);
      setSemana(lunesActual);
    }
  }

  function cambiarLaboratorio(e) {
    setCargando(true);
    setLaboratorioId(e.target.value);
  }

  function actualizar() {
    setCargando(true);
    setRecarga(valor => valor + 1);
  }

  const dias = calendario?.dias || [];

  const todosHorarios = dias.flatMap(
    dia => dia.horarios
  );

  const franjas = [
    ...new Set(
      todosHorarios.map(
        h => `${h.hora_inicio} - ${h.hora_fin}`
      )
    )
  ].sort();

  const libres = todosHorarios.filter(
    h => h.estado === 'LIBRE'
  ).length;

  const reservados = todosHorarios.filter(
    h => h.estado === 'RESERVADO'
  ).length;

  const bloqueados = todosHorarios.filter(
    h => h.estado === 'BLOQUEADO'
  ).length;

  const parciales = todosHorarios.filter(
    h => h.estado === 'PARCIAL'
  ).length;

  return (
    <PanelBase
      titulo="Calendario"
      opciones={menus[usuario.rol]}
      saludo={false}
    >

      <section className="cal-pagina">

        <header className="cal-encabezado">
          <div>
            <h1>Calendario semanal</h1>

            <p>
              Consulta los horarios y la disponibilidad
              de los laboratorios.
            </p>
          </div>

          <button
            className="cal-boton"
            onClick={actualizar}
            disabled={cargando || !laboratorioId}
          >
            Actualizar
          </button>
        </header>

        <div className="cal-controles">

          <div className="cal-selector">

            <label htmlFor="laboratorio">
              Seleccionar laboratorio
            </label>

            <select
              id="laboratorio"
              value={laboratorioId}
              onChange={cambiarLaboratorio}
              disabled={cargandoLabs}
            >
              <option value="" disabled>
                Seleccione un laboratorio
              </option>

              {laboratorios.map(lab => (
                <option key={lab.id} value={lab.id}>
                  {lab.nombre}
                </option>
              ))}

            </select>

          </div>

          <div className="cal-navegacion">

            <button
              className="cal-flecha"
              onClick={() => cambiarSemana(-1)}
              aria-label="Semana anterior"
            >
              ‹
            </button>

            <div className="cal-fecha">
              <strong>
                {mostrarFecha(inicio)} - {mostrarFecha(fin)}
              </strong>

              <span>{semana.getFullYear()}</span>
            </div>

            <button
              className="cal-flecha"
              onClick={() => cambiarSemana(1)}
              aria-label="Semana siguiente"
            >
              ›
            </button>

            <button
              className="cal-hoy"
              onClick={volverHoy}
            >
              Hoy
            </button>

          </div>

        </div>

        {errorLabs ? (

          <div className="cal-error" role="alert">
            {errorLabs}
          </div>

        ) : cargandoLabs ? (

          <div className="cal-mensaje">
            Cargando laboratorios...
          </div>

        ) : laboratorios.length === 0 ? (

          <div className="cal-mensaje">
            No existen laboratorios registrados.
          </div>

        ) : cargando ? (

          <div className="cal-mensaje">
            Cargando calendario...
          </div>

        ) : error ? (

          <div className="cal-error" role="alert">
            {error}

            <button
              className="cal-boton"
              onClick={actualizar}
            >
              Reintentar
            </button>
          </div>

        ) : calendario && (

          <>

            <div className="cal-indicadores">

              <article className="cal-indicador libre">
                <span>Horarios libres</span>
                <strong>{libres}</strong>
              </article>

              <article className="cal-indicador reservado">
                <span>Reservados</span>
                <strong>{reservados}</strong>
              </article>

              <article className="cal-indicador bloqueado">
                <span>Bloqueados</span>
                <strong>{bloqueados}</strong>
              </article>

              <article className="cal-indicador parcial">
                <span>Ocupación parcial</span>
                <strong>{parciales}</strong>
              </article>

            </div>

            <div className="cal-contenedor">

              <div className="cal-subtitulo">
                <h2>{calendario.laboratorio.nombre}</h2>

                <p>
                  Capacidad: {calendario.laboratorio.capacidad}
                  {' '}puestos
                </p>
              </div>

              <div className="cal-leyenda">

                {Object.entries(estados).map(
                  ([estado, nombre]) => (
                    <span key={estado}>
                      <i className={estado.toLowerCase()} />
                      {nombre}
                    </span>
                  )
                )}

                <span>
                  <i className="sin-horario" />
                  Sin horario
                </span>

              </div>

              {franjas.length === 0 ? (

                <div className="cal-mensaje">
                  No existen horarios registrados
                  para esta semana.
                </div>

              ) : (

                <div className="cal-tabla-scroll">

                  <table className="cal-tabla">

                    <thead>
                      <tr>
                        <th scope="col">Horario</th>

                        {dias.map((dia, indice) => (
                          <th
                            key={dia.fecha}
                            scope="col"
                          >
                            {nombresDias[indice]}

                            <small>
                              {mostrarFecha(dia.fecha)}
                            </small>
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>

                      {franjas.map(franja => (

                        <tr key={franja}>

                          <th scope="row">
                            {franja}
                          </th>

                          {dias.map(dia => {

                            const horario = dia.horarios.find(
                              h =>
                                `${h.hora_inicio} - ${h.hora_fin}`
                                === franja
                            );

                            return (
                              <td key={dia.fecha}>

                                {horario ? (

                                  <div
                                    className={
                                      `cal-celda ${
                                        horario.estado.toLowerCase()
                                      }`
                                    }
                                    title={horario.detalle}
                                  >

                                    <strong>
                                      {estados[horario.estado]}
                                    </strong>

                                    {horario.estado !== 'LIBRE' && (
                                      <small>
                                        {horario.detalle}
                                      </small>
                                    )}

                                  </div>

                                ) : (

                                  <div className="cal-celda sin-horario">
                                    —
                                  </div>

                                )}

                              </td>
                            );
                          })}

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              )}

              <p className="cal-nota">
                El calendario muestra la ocupación registrada.
                La disponibilidad definitiva se valida al
                realizar una reserva.
              </p>

            </div>

          </>

        )}

      </section>

    </PanelBase>
  );
}