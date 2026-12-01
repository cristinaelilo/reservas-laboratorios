import PanelBase from '../components/PanelBase';
import { opcionesDocente } from './menuDocente';
import { Link } from 'react-router-dom';

const descripcionesModulo = {
  Laboratorios: 'Consulta las salas disponibles y su equipamiento.',
  'Solicitar laboratorio': 'Reserva un laboratorio completo para tus clases o prácticas.',
  'Mis solicitudes': 'Revisa el estado de tus solicitudes enviadas.',
  Calendario: 'Visualiza la disponibilidad semanal por laboratorio.',
  'Reportar incidencia': 'Notifica fallas o daños detectados en los equipos.',
  Notificaciones: 'Consulta avisos sobre aprobaciones o cambios en tus reservas.',
};

export default function DocenteLayout() {
  return (
    <PanelBase
      titulo="Gestiona tus reservas y actividades académicas."
      opciones={opcionesDocente}
    >
      <section className="lab-modulos">
        {opcionesDocente.map((opcion) => {
          const texto = typeof opcion === 'string' ? opcion : opcion.texto;

          return (
            <article className="lab-modulo" key={texto}>
              <h3>{texto}</h3>
              <p>{descripcionesModulo[texto] || 'Módulo del sistema'}</p>

              {typeof opcion !== 'string' && (
                <Link className="lab-modulo-enlace" to={opcion.ruta}>
                  Ir a {texto.toLowerCase()} →
                </Link>
              )}
            </article>
          );
        })}
      </section>
    </PanelBase>
  );
}