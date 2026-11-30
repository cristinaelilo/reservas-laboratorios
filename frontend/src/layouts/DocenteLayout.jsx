import PanelBase from '../components/PanelBase';
import { opcionesDocente } from './menuDocente';
import { Link } from 'react-router-dom';

export default function DocenteLayout() {
  return (
    <PanelBase
      titulo="Gestiona tus reservas y actividades académicas."
      opciones={opcionesDocente}
    >
      <section className="lab-modulos">
        {opcionesDocente.map(opcion => {
          const texto = typeof opcion === 'string'
            ? opcion
            : opcion.texto;

          return (
            <article className="lab-modulo" key={texto}>
              <h3>{texto}</h3>

              {typeof opcion === 'string' ? (
                <p>Módulo del sistema</p>
              ) : (
                <Link to={opcion.ruta}>
                  Ver notificaciones
                </Link>
              )}
            </article>
          );
        })}
      </section>
    </PanelBase>
  );
}