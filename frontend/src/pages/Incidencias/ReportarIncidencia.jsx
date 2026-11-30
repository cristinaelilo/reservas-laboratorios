import { useEffect, useState } from 'react';
import PanelBase from '../../components/PanelBase';
import { opcionesDocente } from '../../layouts/menuDocente';
import { opcionesEstudiante } from '../../layouts/menuEstudiante';
import { useAuth } from '../../context/AuthContext';
import { listarEquipos } from '../../services/equipos.service';
import { listarMisIncidencias, reportarIncidencia } from '../../services/incidencias.service';
import { mensajeDeError } from '../../services/laboratoriosService';
import '../modulos.css';

const estados = { ABIERTA: 'Abierta', EN_REVISION: 'En revisión', RESUELTA: 'Resuelta' };
const prioridades = { BAJA: 'Baja', MEDIA: 'Media', ALTA: 'Alta' };

export default function ReportarIncidencia() {
  const { usuario } = useAuth();
  const opciones = usuario.rol === 'DOCENTE' ? opcionesDocente : opcionesEstudiante;
  const [equipos, setEquipos] = useState([]);
  const [misIncidencias, setMisIncidencias] = useState([]);
  const [equipoId, setEquipoId] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState('MEDIA');
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  async function cargarDatos() {
    try {
      const [listaEquipos, listaIncidencias] = await Promise.all([listarEquipos(), listarMisIncidencias()]);
      setEquipos(listaEquipos);
      setMisIncidencias(listaIncidencias);
    } catch (e) { setError(mensajeDeError(e)); }
    finally { setCargando(false); }
  }
  useEffect(() => { cargarDatos(); }, []);

  async function enviar(e) {
    e.preventDefault(); setError(''); setExito(''); setEnviando(true);
    try {
      const respuesta = await reportarIncidencia({ equipo_id: Number(equipoId), descripcion, prioridad });
      setExito(respuesta.mensaje || 'Incidencia reportada correctamente.');
      setEquipoId(''); setDescripcion(''); setPrioridad('MEDIA');
      await cargarDatos();
    } catch (e) { setError(mensajeDeError(e)); }
    finally { setEnviando(false); }
  }

  return <PanelBase titulo="Reporta problemas en los equipos y consulta su seguimiento." opciones={opciones} saludo={false}>
    <section className="modulo-pagina">
      <div className="modulo-encabezado"><div><h1>Reportar incidencia</h1><p>Describe el problema para que el administrador pueda revisarlo.</p></div></div>
      {error && <div className="modulo-alerta error">{error}</div>}{exito && <div className="modulo-alerta exito">{exito}</div>}
      <form className="modulo-tarjeta" onSubmit={enviar}>
        <div className="modulo-form-grid">
          <label>Equipo<select value={equipoId} onChange={(e) => setEquipoId(e.target.value)} required><option value="">Selecciona un equipo</option>{equipos.map((equipo) => <option key={equipo.id} value={equipo.id}>{equipo.codigo} — {equipo.tipo} ({equipo.laboratorio})</option>)}</select></label>
          <label>Prioridad<select value={prioridad} onChange={(e) => setPrioridad(e.target.value)}><option value="BAJA">Baja</option><option value="MEDIA">Media</option><option value="ALTA">Alta</option></select></label>
          <label className="ancho-completo">Descripción del problema<textarea rows="4" maxLength="500" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Explica qué sucede con el equipo" required /></label>
        </div>
        <button className="modulo-boton" type="submit" disabled={enviando || !equipos.length}>{enviando ? 'Enviando...' : 'Enviar reporte'}</button>
      </form>
      <div className="modulo-subtitulo"><h2>Mis incidencias</h2><span>Seguimiento de tus reportes</span></div>
      {cargando ? <p>Cargando incidencias...</p> : misIncidencias.length === 0 ? <div className="modulo-tarjeta modulo-vacio">Todavía no has reportado incidencias.</div> : <div className="modulo-tabla-contenedor"><table className="modulo-tabla"><thead><tr><th>Equipo</th><th>Laboratorio</th><th>Descripción</th><th>Prioridad</th><th>Estado</th><th>Comentario del administrador</th></tr></thead><tbody>{misIncidencias.map((incidencia) => <tr key={incidencia.id}><td>{incidencia.equipo_codigo}</td><td>{incidencia.laboratorio_nombre}</td><td>{incidencia.descripcion}</td><td>{prioridades[incidencia.prioridad]}</td><td><span className={`estado-pill ${incidencia.estado.toLowerCase()}`}>{estados[incidencia.estado]}</span></td><td>{incidencia.comentario_admin || 'Sin comentarios'}</td></tr>)}</tbody></table></div>}
    </section>
  </PanelBase>;
}
