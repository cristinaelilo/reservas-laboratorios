
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PanelBase from '../../components/PanelBase';
import { opcionesDocente } from '../../layouts/menuDocente';
import { listarLaboratorios } from '../../services/laboratoriosService';
import './Laboratorios.css';

export default function LaboratoriosDocente() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargarLaboratorios() {
      try {
        const datos = await listarLaboratorios();
        setLaboratorios(datos);
      } catch (error) {
        setError('No se pudieron cargar los laboratorios.');
      } finally {
        setCargando(false);
      }
    }

    cargarLaboratorios();
  }, []);

  const laboratoriosFiltrados = laboratorios.filter(lab => {
    const texto = busqueda.toLowerCase();

    return (
      lab.nombre.toLowerCase().includes(texto) ||
      (lab.software || '').toLowerCase().includes(texto)
    );
  });

  return (
    <PanelBase
      opciones={opcionesDocente}
      saludo={false}
    >
      <section className="doc-laboratorios">

        <header className="doc-laboratorios-encabezado">
          <h1>Laboratorios</h1>
          <p>
            Explora los espacios, su equipamiento y disponibilidad.
          </p>
        </header>

        <div className="doc-laboratorios-busqueda">
          <input
            type="search"
            placeholder="Buscar por nombre o software..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            aria-label="Buscar laboratorios"
          />
        </div>

        {cargando && (
          <p className="doc-laboratorios-mensaje">
            Cargando laboratorios...
          </p>
        )}

        {error && (
          <p className="doc-laboratorios-error" role="alert">
            {error}
          </p>
        )}

        {!cargando && !error &&
          laboratoriosFiltrados.length === 0 && (
            <p className="doc-laboratorios-mensaje">
              No se encontraron laboratorios.
            </p>
          )}

        {!cargando && !error && (
          <div className="doc-laboratorios-grid">

            {laboratoriosFiltrados.map(lab => {
              const disponible = lab.estado === 'DISPONIBLE';

              return (
                <article
                  className="doc-laboratorio-tarjeta"
                  key={lab.id}
                >

                  <div className="doc-laboratorio-superior">

                    <div className="doc-laboratorio-icono">
                      <svg
                        width="30"
                        height="30"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M9 3h6" />
                        <path d="M10 3v7l-5 9a1.5 1.5 0 0 0 1.3 2.2h11.4A1.5 1.5 0 0 0 19 19l-5-9V3" />
                        <path d="M7 16h10" />
                      </svg>
                    </div>

                    <span
                      className={`doc-laboratorio-estado ${
                        disponible ? 'disponible' : 'no-disponible'
                      }`}
                    >
                      {disponible ? 'Disponible' : 'No disponible'}
                    </span>

                  </div>

                  <h2>{lab.nombre}</h2>

                  <p className="doc-laboratorio-ubicacion">
                    {lab.ubicacion || 'Ubicación no especificada'}
                  </p>

                  <div className="doc-laboratorio-informacion">

                    <div>
                      <small>CAPACIDAD</small>
                      <p>{lab.capacidad} personas</p>
                    </div>

                    <div>
                      <small>SOFTWARE</small>
                      <p>{lab.software || 'No especificado'}</p>
                    </div>

                  </div>

                  <div className="doc-laboratorio-acciones">

                    {disponible ? (
                      <Link
                        to="/docente/solicitar"
                        className="doc-laboratorio-reservar"
                      >
                        Reservar espacio
                        <span>›</span>
                      </Link>
                    ) : (
                      <span className="doc-laboratorio-deshabilitado">
                        No disponible
                        <span>›</span>
                      </span>
                    )}

                  </div>

                </article>
              );
            })}

          </div>
        )}

      </section>
    </PanelBase>
  );
}
