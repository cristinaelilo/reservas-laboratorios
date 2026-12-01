import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PanelBase from '../components/PanelBase';
import { opcionesEstudiante } from '../layouts/menuEstudiante';
import { listarLaboratorios } from '../services/laboratoriosService';
import './LaboratoriosEstudiante.css';

export default function LaboratoriosEstudiante() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('TODOS');

  useEffect(() => {
    listarLaboratorios()
      .then(datos => setLaboratorios(datos))
      .catch(() => {
        setError('No se pudieron cargar los laboratorios.');
      })
      .finally(() => setCargando(false));
  }, []);

  const laboratoriosFiltrados = laboratorios.filter(lab => {
    const texto = busqueda.toLowerCase();

    const coincideBusqueda =
      lab.nombre.toLowerCase().includes(texto) ||
      (lab.ubicacion || '').toLowerCase().includes(texto) ||
      (lab.software || '').toLowerCase().includes(texto);

    const coincideEstado =
      filtro === 'TODOS' || lab.estado === filtro;

    return coincideBusqueda && coincideEstado;
  });

  return (
    <PanelBase
      opciones={opcionesEstudiante}
      saludo={false}
    >
      <section className="estlabs-pagina">

        <header className="estlabs-encabezado">
          <h1>Laboratorios</h1>
          <p>
            Conoce los espacios disponibles para tus
            prácticas académicas.
          </p>
        </header>

        <div className="estlabs-resumen">

          <div className="estlabs-indicador">
            <span>Total de laboratorios</span>
            <strong>{laboratorios.length}</strong>
          </div>

          <div className="estlabs-indicador disponible">
            <span>Disponibles</span>
            <strong>
              {laboratorios.filter(
                lab => lab.estado === 'DISPONIBLE'
              ).length}
            </strong>
          </div>

          <div className="estlabs-indicador mantenimiento">
            <span>En mantenimiento</span>
            <strong>
              {laboratorios.filter(
                lab => lab.estado === 'MANTENIMIENTO'
              ).length}
            </strong>
          </div>

        </div>

        <div className="estlabs-filtros">

          <input
            type="search"
            placeholder="Buscar laboratorio..."
            aria-label="Buscar laboratorio"
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />

          <select
            aria-label="Filtrar por estado"
            value={filtro}
            onChange={e => setFiltro(e.target.value)}
          >
            <option value="TODOS">Todos los estados</option>
            <option value="DISPONIBLE">Disponibles</option>
            <option value="MANTENIMIENTO">
              En mantenimiento
            </option>
          </select>

        </div>

        {cargando && (
          <p className="estlabs-mensaje">
            Cargando laboratorios...
          </p>
        )}

        {error && (
          <p className="estlabs-error" role="alert">
            {error}
          </p>
        )}

        {!cargando && !error &&
          laboratoriosFiltrados.length === 0 && (
            <p className="estlabs-mensaje">
              No se encontraron laboratorios.
            </p>
          )}

        <div className="estlabs-grid">

          {laboratoriosFiltrados.map(lab => (
            <article
              className="estlabs-tarjeta"
              key={lab.id}
            >

              <div className="estlabs-portada">

                <svg
                  width="65"
                  height="65"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="13"
                    rx="2"
                  />
                  <path d="M8 21h8M12 17v4" />
                </svg>

              </div>

              <div className="estlabs-contenido">

                <span
                  className={`estlabs-estado ${
                    lab.estado === 'DISPONIBLE'
                      ? 'disponible'
                      : 'mantenimiento'
                  }`}
                >
                  {lab.estado === 'DISPONIBLE'
                    ? 'Disponible'
                    : 'En mantenimiento'}
                </span>

                <h2>{lab.nombre}</h2>

                <div className="estlabs-datos">

                  <p>
                    <strong>Ubicación:</strong>{' '}
                    {lab.ubicacion}
                  </p>

                  <p>
                    <strong>Capacidad:</strong>{' '}
                    {lab.capacidad} puestos
                  </p>

                  <p>
                    <strong>Software:</strong>{' '}
                    {lab.software || 'No especificado'}
                  </p>

                </div>

                <div className="estlabs-acciones">

                  <Link
                    to="/estudiante/calendario"
                    className="estlabs-boton secundario"
                  >
                    Ver calendario
                  </Link>

                  {lab.estado === 'DISPONIBLE' && (
                    <Link
                      to="/estudiante/reservas"
                      className="estlabs-boton principal"
                    >
                      Reservar puesto
                    </Link>
                  )}

                </div>

              </div>

            </article>
          ))}

        </div>

      </section>
    </PanelBase>
  );
}