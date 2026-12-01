import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';

export default function PanelBase({ titulo, opciones, saludo = true, children }) {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [menuAbierto, setMenuAbierto] = useState(false);

  const roles = {
    ADMIN: 'Administrador',
    DOCENTE: 'Docente',
    ESTUDIANTE: 'Estudiante'
  };

  const clasesRol = {
    ADMIN: 'lab-panel-admin',
    DOCENTE: 'lab-panel-docente',
    ESTUDIANTE: 'lab-panel-estudiante'
  };

  const rol = roles[usuario.rol];
  const inicio = `/${usuario.rol.toLowerCase()}`;
  const claseRol = clasesRol[usuario.rol] || '';
  const tieneDrawerMovil = Boolean(clasesRol[usuario.rol]);

  const iniciales = usuario.nombre
    .split(' ')
    .slice(0, 2)
    .map(nombre => nombre.charAt(0).toUpperCase())
    .join('');

  const [fecha] = useState(() =>
    new Date().toLocaleDateString('es-EC', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    })
  );

  function cerrarSesion() {
    logout();
    navigate('/login', { replace: true });
  }

  function cerrarMenu() {
    setMenuAbierto(false);
  }

  function renderizarItem(ruta, texto) {
    const activo = pathname === ruta;

    return (
      <div
        key={ruta}
        className={`lab-menu-item${activo ? ' lab-menu-activo' : ''}`}
        role="link"
        tabIndex={0}
        aria-current={activo ? 'page' : undefined}
        onClick={() => {
          navigate(ruta);
          cerrarMenu();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            navigate(ruta);
            cerrarMenu();
          }
        }}
      >
        {texto}
      </div>
    );
  }

  return (
    <div className={`lab-panel ${claseRol}`.trim()}>

      {tieneDrawerMovil && menuAbierto && (
        <div
          className="lab-menu-overlay"
          onClick={cerrarMenu}
          aria-hidden="true"
        />
      )}

      <aside
        id="lab-menu-lateral"
        className={`lab-sidebar ${menuAbierto ? 'lab-sidebar-abierto' : ''}`}
      >

        <div className="lab-sidebar-marca">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M9 3h6M10 3v7L4 20h16l-6-10V3M7 16h10" />
          </svg>

          LABU

          {tieneDrawerMovil && (
            <button
              type="button"
              className="lab-menu-cerrar"
              onClick={cerrarMenu}
              aria-label="Cerrar menú"
            >
              ×
            </button>
          )}
        </div>

        <div className="lab-sidebar-rol">
          <div>
            <small>ESPACIO DE</small>
            <strong>{rol}</strong>
          </div>
        </div>

        <nav className="lab-sidebar-nav">

          {renderizarItem(inicio, 'Panel general')}

          {opciones.map(opcion =>
            typeof opcion === 'string' ? (
              <div className="lab-menu-item" key={opcion}>
                {opcion}
              </div>
            ) : (
              renderizarItem(opcion.ruta, opcion.texto)
            )
          )}

        </nav>

        <button
          type="button"
          className="lab-cerrar-sesion"
          onClick={cerrarSesion}
        >
          Cerrar sesión
        </button>

      </aside>

      <div className="lab-panel-contenido">

        <header className="lab-panel-header">

          {tieneDrawerMovil && (
            <button
              type="button"
              className="lab-menu-abrir"
              onClick={() => setMenuAbierto(true)}
              aria-label="Abrir menú"
              aria-expanded={menuAbierto}
              aria-controls="lab-menu-lateral"
            >
              ☰
            </button>
          )}

          <div>
            <h2>Gestión de Laboratorios</h2>
            <p>Facultad de Ingeniería</p>
          </div>

          <div className="lab-perfil">

            <div className="lab-avatar">
              {iniciales}
            </div>

            <div className="lab-perfil-datos">
              <strong>{usuario.nombre}</strong>
              <small>{rol}</small>
            </div>

          </div>

        </header>

        <main className="lab-panel-main">

          {saludo && (
            <section className="lab-saludo">

              <p className="lab-fecha">{fecha}</p>

              <h1>
                Hola, {usuario.nombre.split(' ')[0]}
              </h1>

              <p className="lab-saludo-descripcion">
                {titulo}
              </p>

            </section>
          )}

          {children}

        </main>

      </div>

    </div>
  );
}