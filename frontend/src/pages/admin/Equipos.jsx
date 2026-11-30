import { useEffect, useState } from 'react';

import PanelBase from '../../components/PanelBase';
import FormularioEquipo from '../../components/FormularioEquipo';
import ModalConfirmar from '../../components/ModalConfirmar';

import { opcionesAdmin } from '../../layouts/menuAdmin';

import {
  listarEquipos,
  crearEquipo,
  actualizarEquipo,
  eliminarEquipo
} from '../../services/equipos.service';

import {
  listarLaboratorios,
  mensajeDeError
} from '../../services/laboratoriosService';

import './Laboratorios.css';
import './Equipos.css';

const nombresEstados = {
  OPERATIVO: 'Operativo',
  DANADO: 'Dañado',
  EN_REPARACION: 'En reparación'
};

export default function Equipos() {
  const [equipos, setEquipos] = useState([]);
  const [laboratorios, setLaboratorios] = useState([]);

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroLaboratorio, setFiltroLaboratorio] = useState('');

  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);

  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [errorModal, setErrorModal] = useState('');

  const [formulario, setFormulario] = useState(false);
  const [equipoEditar, setEquipoEditar] = useState(null);
  const [equipoEliminar, setEquipoEliminar] = useState(null);

  async function cargarDatos() {
    setCargando(true);
    setError('');

    try {
      const [datosEquipos, datosLaboratorios] = await Promise.all([
        listarEquipos(),
        listarLaboratorios()
      ]);

      setEquipos(datosEquipos);
      setLaboratorios(datosLaboratorios);
    } catch (error) {
      setError(mensajeDeError(error));
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  function abrirFormulario(equipo = null) {
    setEquipoEditar(equipo);
    setErrorModal('');
    setExito('');
    setFormulario(true);
  }

  function cerrarFormulario() {
    setFormulario(false);
    setEquipoEditar(null);
    setErrorModal('');
  }

  async function guardarEquipo(datos) {
    setEnviando(true);
    setErrorModal('');

    try {
      if (equipoEditar) {
        await actualizarEquipo(equipoEditar.id, datos);
        setExito('Equipo actualizado correctamente.');
      } else {
        await crearEquipo(datos);
        setExito('Equipo registrado correctamente.');
      }

      cerrarFormulario();
      await cargarDatos();

    } catch (error) {
      setErrorModal(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  }

  function confirmarEliminacion(equipo) {
    setEquipoEliminar(equipo);
    setErrorModal('');
    setExito('');
  }

  async function borrarEquipo() {
    setEnviando(true);
    setErrorModal('');

    try {
      await eliminarEquipo(equipoEliminar.id);

      setEquipoEliminar(null);
      setExito('Equipo eliminado correctamente.');

      await cargarDatos();

    } catch (error) {
      setErrorModal(mensajeDeError(error));
    } finally {
      setEnviando(false);
    }
  }

  const equiposFiltrados = equipos.filter(equipo => {
    const texto = busqueda.trim().toLowerCase();

    const coincideBusqueda =
      equipo.codigo.toLowerCase().includes(texto) ||
      equipo.tipo.toLowerCase().includes(texto) ||
      (equipo.laboratorio || '').toLowerCase().includes(texto);

    const coincideEstado =
      !filtroEstado || equipo.estado === filtroEstado;

    const coincideLaboratorio =
      !filtroLaboratorio ||
      String(equipo.laboratorio_id) === filtroLaboratorio;

    return (
      coincideBusqueda &&
      coincideEstado &&
      coincideLaboratorio
    );
  });

  const operativos = equipos.filter(
    equipo => equipo.estado === 'OPERATIVO'
  ).length;

  const danados = equipos.filter(
    equipo => equipo.estado === 'DANADO'
  ).length;

  const reparacion = equipos.filter(
    equipo => equipo.estado === 'EN_REPARACION'
  ).length;

  return (
    <PanelBase
      opciones={opcionesAdmin}
      saludo={false}
    >
      <section className="labs-pagina">

        <div className="labs-encabezado">
          <div>
            <h1>Gestión de equipos</h1>
            <p>
              Administra los equipos de los laboratorios.
            </p>
          </div>

          <button
            className="labs-boton labs-boton-primario"
            onClick={() => abrirFormulario()}
            disabled={cargando || Boolean(error)}
          >
            + Nuevo equipo
          </button>
        </div>

        {exito && (
          <p className="labs-aviso labs-aviso-exito" role="status">
            {exito}
          </p>
        )}

        <div className="equipos-resumen">
          <article className="equipos-indicador">
            <span>Total de equipos</span>
            <strong>{equipos.length}</strong>
          </article>

          <article className="equipos-indicador">
            <span>Operativos</span>
            <strong className="equipos-verde">{operativos}</strong>
          </article>

          <article className="equipos-indicador">
            <span>Dañados</span>
            <strong className="equipos-rojo">{danados}</strong>
          </article>

          <article className="equipos-indicador">
            <span>En reparación</span>
            <strong className="equipos-naranja">{reparacion}</strong>
          </article>
        </div>

        <div className="equipos-filtros">

          <input
            type="search"
            aria-label="Buscar equipo"
            placeholder="Buscar equipo..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
          />

          <select
            aria-label="Filtrar por laboratorio"
            value={filtroLaboratorio}
            onChange={e => setFiltroLaboratorio(e.target.value)}
          >
            <option value="">Todos los laboratorios</option>

            {laboratorios.map(laboratorio => (
              <option
                key={laboratorio.id}
                value={laboratorio.id}
              >
                {laboratorio.nombre}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por estado"
            value={filtroEstado}
            onChange={e => setFiltroEstado(e.target.value)}
          >
            <option value="">Todos los estados</option>
            <option value="OPERATIVO">Operativo</option>
            <option value="DANADO">Dañado</option>
            <option value="EN_REPARACION">En reparación</option>
          </select>

        </div>

        {cargando ? (
          <p className="labs-mensaje">Cargando equipos...</p>
        ) : error ? (
          <div className="labs-mensaje labs-mensaje-error">
            <p role="alert">{error}</p>

            <button
              className="labs-boton labs-boton-claro"
              onClick={cargarDatos}
            >
              Reintentar
            </button>
          </div>
        ) : equiposFiltrados.length === 0 ? (
          <p className="labs-mensaje">
            No se encontraron equipos.
          </p>
        ) : (
          <div className="equipos-tabla-contenedor">
            <table className="equipos-tabla">

              <thead>
                <tr>
                  <th>Código</th>
                  <th>Tipo de equipo</th>
                  <th>Laboratorio</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {equiposFiltrados.map(equipo => (
                  <tr key={equipo.id}>
                    <td><strong>{equipo.codigo}</strong></td>
                    <td>{equipo.tipo}</td>
                    <td>{equipo.laboratorio}</td>

                    <td>
                      <span
                        className={`equipos-estado ${equipo.estado.toLowerCase()}`}
                      >
                        {nombresEstados[equipo.estado]}
                      </span>
                    </td>

                    <td>
                      <div className="equipos-acciones">

                        <button
                          className="labs-boton labs-boton-claro labs-boton-chico"
                          onClick={() => abrirFormulario(equipo)}
                        >
                          Editar
                        </button>

                        <button
                          className="labs-boton labs-boton-peligro labs-boton-chico"
                          onClick={() => confirmarEliminacion(equipo)}
                        >
                          Eliminar
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        {!cargando && !error && (
          <p className="equipos-contador">
            Mostrando {equiposFiltrados.length} de {equipos.length} equipos.
          </p>
        )}

        {formulario && (
          <FormularioEquipo
            equipo={equipoEditar}
            laboratorios={laboratorios}
            onGuardar={guardarEquipo}
            onCancelar={cerrarFormulario}
            enviando={enviando}
            error={errorModal}
          />
        )}

        {equipoEliminar && (
          <ModalConfirmar
            titulo="Eliminar equipo"
            mensaje={`¿Está seguro de eliminar el equipo ${equipoEliminar.codigo}?`}
            textoConfirmar="Eliminar"
            peligro={true}
            enviando={enviando}
            error={errorModal}
            onConfirmar={borrarEquipo}
            onCancelar={() => setEquipoEliminar(null)}
          />
        )}

      </section>
    </PanelBase>
  );
}