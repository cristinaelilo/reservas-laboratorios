import { useEffect, useState } from 'react';
import PanelBase from '../../components/PanelBase';
import { opcionesDocente } from '../../layouts/menuDocente';
import { listarLaboratorios, mensajeDeError } from '../../services/laboratoriosService';
import { consultarDisponibilidad, solicitarLaboratorio } from '../../services/solicitudes.service';
import '../modulos.css';

function fechaHoy() {
  const fecha = new Date();
  return new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function SolicitarLaboratorio() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [laboratorioId, setLaboratorioId] = useState('');
  const [fecha, setFecha] = useState(fechaHoy());
  const [franjas, setFranjas] = useState([]);
  const [horarioId, setHorarioId] = useState('');
  const [asignatura, setAsignatura] = useState('');
  const [motivo, setMotivo] = useState('');
  const [cargando, setCargando] = useState(true);
  const [consultando, setConsultando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  useEffect(() => {
    async function cargar() {
      try {
        const datos = await listarLaboratorios();
        const disponibles = datos.filter((lab) => lab.estado === 'DISPONIBLE');
        setLaboratorios(disponibles);
        if (disponibles.length) setLaboratorioId(String(disponibles[0].id));
      } catch (e) { setError(mensajeDeError(e)); }
      finally { setCargando(false); }
    }
    cargar();
  }, []);

  useEffect(() => {
    async function consultar() {
      if (!laboratorioId || !fecha) { setFranjas([]); return; }
      setConsultando(true); setHorarioId(''); setError('');
      try {
        const datos = await consultarDisponibilidad(laboratorioId, fecha);
        setFranjas(datos.franjas || []);
      } catch (e) { setError(mensajeDeError(e)); setFranjas([]); }
      finally { setConsultando(false); }
    }
    consultar();
  }, [laboratorioId, fecha]);

  async function enviar(e) {
    e.preventDefault(); setError(''); setExito('');
    if (!horarioId) { setError('Selecciona una franja horaria que esté libre.'); return; }
    setEnviando(true);
    try {
      const respuesta = await solicitarLaboratorio({ laboratorio_id: Number(laboratorioId), horario_id: Number(horarioId), fecha, asignatura, motivo });
      setExito(respuesta.mensaje || 'Solicitud enviada correctamente.');
      setAsignatura(''); setMotivo(''); setHorarioId('');
    } catch (e) { setError(mensajeDeError(e)); }
    finally { setEnviando(false); }
  }

  return (
    <PanelBase titulo="Solicita un laboratorio y revisa sus horarios disponibles." opciones={opcionesDocente} saludo={false}>
      <section className="modulo-pagina">
        <div className="modulo-encabezado"><div><h1>Solicitar laboratorio</h1><p>Selecciona una fecha y una franja disponible para enviar tu solicitud.</p></div></div>
        {error && <div className="modulo-alerta error">{error}</div>}
        {exito && <div className="modulo-alerta exito">{exito}</div>}
        {cargando ? <p>Cargando laboratorios...</p> : (
          <form className="modulo-tarjeta" onSubmit={enviar}>
            <div className="modulo-form-grid">
              <label>Laboratorio<select value={laboratorioId} onChange={(e) => setLaboratorioId(e.target.value)} required><option value="">Selecciona un laboratorio</option>{laboratorios.map((lab) => <option key={lab.id} value={lab.id}>{lab.nombre} — {lab.ubicacion}</option>)}</select></label>
              <label>Fecha<input type="date" min={fechaHoy()} value={fecha} onChange={(e) => setFecha(e.target.value)} required /></label>
              <label>Asignatura<input value={asignatura} onChange={(e) => setAsignatura(e.target.value)} maxLength="100" placeholder="Ej. Programación Web" required /></label>
              <label className="ancho-completo">Motivo de la solicitud<textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength="500" rows="3" placeholder="Explica brevemente para qué necesitas el laboratorio" required /></label>
            </div>
            <div className="modulo-subtitulo"><h2>Horarios disponibles</h2><span>Elige una franja libre</span></div>
            {consultando ? <p>Consultando disponibilidad...</p> : franjas.length === 0 ? <p className="modulo-vacio">Selecciona un laboratorio y una fecha para consultar sus horarios.</p> : (
              <div className="franjas-lista">{franjas.map((franja) => <label key={franja.horario_id} className={`franja-opcion ${franja.estado.toLowerCase()}`}><input type="radio" name="horario" value={franja.horario_id} checked={String(horarioId) === String(franja.horario_id)} onChange={(e) => setHorarioId(e.target.value)} disabled={franja.estado !== 'LIBRE'} /><span><strong>{franja.hora_inicio} - {franja.hora_fin}</strong><small>{franja.estado === 'LIBRE' ? 'Disponible' : (franja.detalle || franja.estado.replace('_', ' '))}</small></span></label>)}</div>
            )}
            <button className="modulo-boton" type="submit" disabled={enviando || !laboratorioId || !franjas.length}>{enviando ? 'Enviando...' : 'Enviar solicitud'}</button>
          </form>
        )}
      </section>
    </PanelBase>
  );
}
