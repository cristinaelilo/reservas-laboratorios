import { useEffect, useState } from 'react';
import PanelBase from '../../components/PanelBase';
import { opcionesAdmin } from '../../layouts/menuAdmin';
import { actualizarIncidencia, listarIncidencias } from '../../services/incidencias.service';
import { mensajeDeError } from '../../services/laboratoriosService';
import '../modulos.css';

const nombresEstados = { ABIERTA: 'Abierta', EN_REVISION: 'En revisión', RESUELTA: 'Resuelta' };
const nombresEquipos = { OPERATIVO: 'Operativo', DANADO: 'Dañado', EN_REPARACION: 'En reparación' };

export default function GestionIncidencias() {
  const [incidencias, setIncidencias] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(null);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [formularios, setFormularios] = useState({});

  async function cargar() {
    setCargando(true); setError('');
    try {
      const datos = await listarIncidencias(filtro);
      setIncidencias(datos);
      const iniciales = {};
      datos.forEach((item) => { iniciales[item.id] = { estado: item.estado, estado_equipo: item.equipo_estado, comentario_admin: item.comentario_admin || '' }; });
      setFormularios(iniciales);
    } catch (e) { setError(mensajeDeError(e)); }
    finally { setCargando(false); }
  }
  useEffect(() => { cargar(); }, [filtro]);

  function cambiarCampo(id, campo, valor) {
    setFormularios((actuales) => ({ ...actuales, [id]: { ...actuales[id], [campo]: valor } }));
  }

  async function guardar(id) {
    setGuardando(id); setError(''); setExito('');
    try {
      const respuesta = await actualizarIncidencia(id, formularios[id]);
      setExito(respuesta.mensaje || 'Incidencia actualizada.');
      await cargar();
    } catch (e) { setError(mensajeDeError(e)); }
    finally { setGuardando(null); }
  }

  return <PanelBase titulo="Revisa los reportes y actualiza el estado de las incidencias y sus equipos." opciones={opcionesAdmin} saludo={false}>
    <section className="modulo-pagina">
      <div className="modulo-encabezado"><div><h1>Gestión de incidencias</h1><p>Consulta los reportes enviados por docentes y estudiantes.</p></div><label className="filtro-incidencias">Estado<select value={filtro} onChange={(e) => setFiltro(e.target.value)}><option value="">Todas</option><option value="ABIERTA">Abiertas</option><option value="EN_REVISION">En revisión</option><option value="RESUELTA">Resueltas</option></select></label></div>
      {error && <div className="modulo-alerta error">{error}</div>}{exito && <div className="modulo-alerta exito">{exito}</div>}
      {cargando ? <p>Cargando incidencias...</p> : incidencias.length === 0 ? <div className="modulo-tarjeta modulo-vacio">No hay incidencias para mostrar.</div> : <div className="incidencias-lista">{incidencias.map((item) => {
        const form = formularios[item.id] || { estado: item.estado, estado_equipo: item.equipo_estado, comentario_admin: item.comentario_admin || '' };
        return <article className="modulo-tarjeta incidencia-admin" key={item.id}>
          <div className="incidencia-admin-cabecera"><div><span className={`estado-pill ${item.prioridad.toLowerCase()}`}>Prioridad {item.prioridad.toLowerCase()}</span><h2>{item.equipo_codigo} — {item.equipo_tipo}</h2><p>{item.laboratorio_nombre} · Reportó: {item.usuario_nombre} ({item.usuario_rol})</p></div><span className={`estado-pill ${item.estado.toLowerCase()}`}>{nombresEstados[item.estado]}</span></div>
          <p className="incidencia-descripcion">{item.descripcion}</p>
          <div className="modulo-form-grid">
            <label>Estado de la incidencia<select value={form.estado} onChange={(e) => cambiarCampo(item.id, 'estado', e.target.value)}><option value="ABIERTA">Abierta</option><option value="EN_REVISION">En revisión</option><option value="RESUELTA">Resuelta</option></select></label>
            <label>Estado del equipo<select value={form.estado_equipo} onChange={(e) => cambiarCampo(item.id, 'estado_equipo', e.target.value)}><option value="OPERATIVO">Operativo</option><option value="DANADO">Dañado</option><option value="EN_REPARACION">En reparación</option></select></label>
            <label className="ancho-completo">Comentario para quien reportó<textarea rows="2" maxLength="500" value={form.comentario_admin} onChange={(e) => cambiarCampo(item.id, 'comentario_admin', e.target.value)} placeholder="Escribe una actualización o solución" /></label>
          </div>
          <div className="incidencia-admin-pie"><small>Estado actual del equipo: {nombresEquipos[item.equipo_estado] || item.equipo_estado}</small><button className="modulo-boton" onClick={() => guardar(item.id)} disabled={guardando === item.id}>{guardando === item.id ? 'Guardando...' : 'Guardar cambios'}</button></div>
        </article>;
      })}</div>}
    </section>
  </PanelBase>;
}
