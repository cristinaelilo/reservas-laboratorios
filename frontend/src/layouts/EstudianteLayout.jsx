import PanelBase from '../components/PanelBase';
import { opcionesEstudiante } from './menuEstudiante';
import { Link } from 'react-router-dom';

const informacionModulos = {
  Laboratorios: {
    descripcion: 'Conoce los espacios y equipos disponibles.',
    icono: 'laboratorios',
    color: 'lavanda'
  },

  'Nueva reserva': {
    descripcion: 'Reserva un puesto para realizar tus prácticas.',
    icono: 'reserva',
    color: 'verde'
  },

  'Mis reservas': {
    descripcion: 'Consulta el estado y el historial de tus reservas.',
    icono: 'historial',
    color: 'azul'
  },

  Calendario: {
    descripcion: 'Revisa los horarios y la ocupación semanal.',
    icono: 'calendario',
    color: 'lavanda'
  },

  'Reportar incidencia': {
    descripcion: 'Informa sobre problemas con los equipos.',
    icono: 'incidencia',
    color: 'rosa'
  },

  Notificaciones: {
    descripcion: 'Consulta los avisos relacionados con tus actividades.',
    icono: 'notificaciones',
    color: 'arena'
  }
};

function IconoModulo({ tipo }) {
  const dibujos = {
    laboratorios: (
      <>
        <rect x="3" y="4" width="18" height="13" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </>
    ),

    reserva: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4M17 3v4M3 10h18M12 13v5M9.5 15.5h5" />
      </>
    ),

    historial: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),

    calendario: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 3v4M17 3v4M3 10h18M8 14h2M14 14h2M8 17h2" />
      </>
    ),

    incidencia: (
      <>
        <path d="M12 3L2 21h20L12 3z" />
        <path d="M12 9v5M12 17h.01" />
      </>
    ),

    notificaciones: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    )
  };

  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {dibujos[tipo]}
    </svg>
  );
}

export default function EstudianteLayout() {
  return (
    <PanelBase
      titulo="Consulta los laboratorios y organiza tus prácticas académicas."
      opciones={opcionesEstudiante}
    >

      <section className="est-bienvenida">
        <div className="est-bienvenida-texto">
          <span className="est-etiqueta">
            ESPACIO ACADÉMICO
          </span>

          <h2>Organiza tus prácticas en un solo lugar</h2>

          <p>
            Consulta los horarios, reserva equipos y administra
            tus actividades en los laboratorios de la universidad.
          </p>

          <Link
            to="/estudiante/reservas"
            className="est-boton-principal"
          >
            Nueva reserva
          </Link>
        </div>

        <div className="est-bienvenida-icono">
          <svg
            width="105"
            height="105"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="13" rx="2" />
            <path d="M8 21h8M12 17v4M8 8h8M8 11h5" />
          </svg>
        </div>
      </section>

      <section className="est-accesos">

        <div className="est-seccion-titulo">
          <h2>Accesos rápidos</h2>
          <p>Selecciona el módulo que necesitas utilizar.</p>
        </div>

        <div className="est-modulos">

          {opcionesEstudiante.map(opcion => {
            const texto = typeof opcion === 'string'
              ? opcion
              : opcion.texto;

            const info = informacionModulos[texto] || {
              descripcion: 'Consulta este módulo del sistema.',
              icono: 'historial',
              color: 'lavanda'
            };

            return (
              <article className="est-modulo" key={texto}>

                <div className={`est-icono est-${info.color}`}>
                  <IconoModulo tipo={info.icono} />
                </div>

                <h3>{texto}</h3>

                <p>{info.descripcion}</p>

                {typeof opcion === 'string' ? (
                  <span className="est-modulo-pendiente">
                    Sin acceso directo
                  </span>
                ) : (
                  <Link
                    to={opcion.ruta}
                    className="est-modulo-enlace"
                  >
                    Abrir módulo
                    <span aria-hidden="true">→</span>
                  </Link>
                )}

              </article>
            );
          })}

        </div>

      </section>

      <section className="est-recomendacion">
        <div className="est-icono est-verde">
          <IconoModulo tipo="calendario" />
        </div>

        <div>
          <h3>Planifica tus reservas</h3>
          <p>
            Recuerda consultar el calendario antes de reservar
            y cancelar con anticipación si no puedes asistir.
          </p>
        </div>

        <Link to="/estudiante/calendario">
          Ver calendario
        </Link>
      </section>

    </PanelBase>
  );
}