import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PanelBase from '../../components/PanelBase';
import { opcionesDocente } from '../../layouts/menuDocente';
import { listarMisSolicitudes } from '../../services/solicitudes.service';
import { mensajeDeError } from '../../services/laboratoriosService';
import '../modulos.css';

const etiquetas = { PENDIENTE: 'Pendiente', APROBADA: 'Aprobada', RECHAZADA: 'Rechazada', CANCELADA: 'Cancelada', FINALIZADA: 'Finalizada' };
export default function MisSolicitudes() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    async function cargar() { try { setSolicitudes(await listarMisSolicitudes()); } catch (e) { setError(mensajeDeError(e)); } finally { setCargando(false); } }
    cargar();
  }, []);
  return <PanelBase titulo="Consulta el estado de las solicitudes que has enviado." opciones={opcionesDocente} saludo={false}>
    <section className="modulo-pagina"><div className="modulo-encabezado"><div><h1>Mis solicitudes</h1><p>Revisa las solicitudes de laboratorio que has realizado.</p></div><Link className="modulo-boton" to="/docente/solicitar">Nueva solicitud</Link></div>
      {error && <div className="modulo-alerta error">{error}</div>}
      {cargando ? <p>Cargando solicitudes...</p> : solicitudes.length === 0 ? <div className="modulo-tarjeta modulo-vacio">Todavía no has enviado solicitudes.</div> : <div className="modulo-tabla-contenedor"><table className="modulo-tabla"><thead><tr><th>Laboratorio</th><th>Fecha</th><th>Horario</th><th>Asignatura</th><th>Estado</th><th>Mensaje</th></tr></thead><tbody>{solicitudes.map((s) => <tr key={s.id}><td>{s.laboratorio_nombre}</td><td>{s.fecha}</td><td>{s.hora_inicio} - {s.hora_fin}</td><td>{s.asignatura}</td><td><span className={`estado-pill ${String(s.estado).toLowerCase()}`}>{etiquetas[s.estado] || s.estado}</span></td><td>{s.mensaje_admin || '—'}</td></tr>)}</tbody></table></div>}
    </section>
  </PanelBase>;
}
