import PanelBase from '../components/PanelBase';
import { opcionesEstudiante } from './menuEstudiante';
import { Link } from 'react-router-dom';

export default function EstudianteLayout() {
  return (
    <PanelBase
      titulo="Consulta los laboratorios y organiza tus prácticas."
      opciones={opcionesEstudiante}
    >
      <section className="lab-modulos">
        {opcionesEstudiante.map(opcion => {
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
                  Abrir {texto.toLowerCase()}
                </Link>
              )}
            </article>
          );
        })}
      </section>
    </PanelBase>
  );
}