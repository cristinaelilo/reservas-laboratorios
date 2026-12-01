import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PanelBase from '../../components/PanelBase';
import { opcionesEstudiante } from '../../layouts/menuEstudiante';
import { listarLaboratorios, mensajeDeError } from '../../services/laboratoriosService';
import {
    consultarDisponibilidad,
    crearReservaPuesto,
    listarEquiposPorLaboratorio,
} from '../../services/reservas.service';
import '../modulos.css';

function fechaHoy() {
    const fecha = new Date();
    return new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function NuevaReserva() {
    const [laboratorios, setLaboratorios] = useState([]);
    const [laboratorioId, setLaboratorioId] = useState('');
    const [fecha, setFecha] = useState(fechaHoy());
    const [franjas, setFranjas] = useState([]);
    const [equiposLab, setEquiposLab] = useState([]);
    const [horarioId, setHorarioId] = useState('');
    const [equipoId, setEquipoId] = useState('');
    const [motivo, setMotivo] = useState('');

    const [cargando, setCargando] = useState(true);
    const [consultando, setConsultando] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');

    useEffect(() => {
        async function cargarLaboratorios() {
            try {
                const datos = await listarLaboratorios();
                const disponibles = datos.filter((lab) => lab.estado === 'DISPONIBLE');
                setLaboratorios(disponibles);
                if (disponibles.length) setLaboratorioId(String(disponibles[0].id));
            } catch (e) {
                setError(mensajeDeError(e));
            } finally {
                setCargando(false);
            }
        }
        cargarLaboratorios();
    }, []);

    useEffect(() => {
        async function cargarDisponibilidadYEquipos() {
            if (!laboratorioId || !fecha) {
                setFranjas([]);
                setEquiposLab([]);
                return;
            }
            setConsultando(true);
            setHorarioId('');
            setEquipoId('');
            setError('');
            try {
                const [disp, equipos] = await Promise.all([
                    consultarDisponibilidad(laboratorioId, fecha),
                    listarEquiposPorLaboratorio(laboratorioId),
                ]);
                setFranjas(disp.franjas || []);
                const filtrados = Array.isArray(equipos)
                    ? equipos.filter((eq) => Number(eq.laboratorio_id) === Number(laboratorioId))
                    : [];
                setEquiposLab(filtrados);
            } catch (e) {
                setError(mensajeDeError(e));
                setFranjas([]);
                setEquiposLab([]);
            } finally {
                setConsultando(false);
            }
        }
        cargarDisponibilidadYEquipos();
    }, [laboratorioId, fecha]);

    const franjaSeleccionada = useMemo(
        () => franjas.find((f) => String(f.horario_id) === String(horarioId)) || null,
        [franjas, horarioId]
    );

    const equiposConEstado = useMemo(() => {
        const ocupados = new Set(franjaSeleccionada?.equipos_ocupados || []);
        return equiposLab.map((eq) => {
            const noOperativo = eq.estado !== 'OPERATIVO';
            const ocupado = ocupados.has(eq.id);
            return {
                ...eq,
                disponible: !noOperativo && !ocupado,
                motivoNoDisponible: noOperativo
                    ? eq.estado === 'DANADO'
                        ? 'Dañado'
                        : 'En reparación'
                    : ocupado
                        ? 'Reservado en esta franja'
                        : 'Disponible',
            };
        });
    }, [equiposLab, franjaSeleccionada]);

    async function enviar(e) {
        e.preventDefault();
        setError('');
        setExito('');

        if (!horarioId) {
            setError('Selecciona una franja horaria disponible.');
            return;
        }
        if (!equipoId) {
            setError('Selecciona un equipo operativo disponible.');
            return;
        }

        setEnviando(true);
        try {
            const respuesta = await crearReservaPuesto({
                laboratorio_id: Number(laboratorioId),
                horario_id: Number(horarioId),
                equipo_id: Number(equipoId),
                fecha,
                motivo,
            });
            setExito(respuesta.mensaje || 'Reserva confirmada automáticamente.');
            setMotivo('');
            setEquipoId('');
            setHorarioId('');

            const dispActualizada = await consultarDisponibilidad(laboratorioId, fecha);
            setFranjas(dispActualizada.franjas || []);
        } catch (e) {
            setError(mensajeDeError(e));
        } finally {
            setEnviando(false);
        }
    }

    return (
        <PanelBase
            titulo="Reserva un puesto de trabajo en los laboratorios disponibles."
            opciones={opcionesEstudiante}
            saludo={false}
        >
            <section className="modulo-pagina">
                <div className="modulo-encabezado">
                    <div>
                        <h1>Nueva reserva</h1>
                        <p>Elige laboratorio, fecha, franja horaria y equipo. Tu reserva se confirma al instante.</p>
                    </div>
                    <Link className="modulo-boton secundario" to="/estudiante/mis-reservas">
                        Ver mis reservas
                    </Link>
                </div>

                {error && <div className="modulo-alerta error">{error}</div>}
                {exito && <div className="modulo-alerta exito">{exito}</div>}

                {cargando ? (
                    <p>Cargando laboratorios...</p>
                ) : (
                    <form className="modulo-tarjeta" onSubmit={enviar}>
                        <div className="modulo-form-grid">
                            <label>
                                Laboratorio
                                <select
                                    value={laboratorioId}
                                    onChange={(e) => setLaboratorioId(e.target.value)}
                                    required
                                >
                                    <option value="">Selecciona un laboratorio</option>
                                    {laboratorios.map((lab) => (
                                        <option key={lab.id} value={lab.id}>
                                            {lab.nombre} — {lab.ubicacion}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label>
                                Fecha
                                <input
                                    type="date"
                                    min={fechaHoy()}
                                    value={fecha}
                                    onChange={(e) => setFecha(e.target.value)}
                                    required
                                />
                            </label>

                            <label className="ancho-completo">
                                Motivo o actividad (opcional)
                                <textarea
                                    value={motivo}
                                    onChange={(e) => setMotivo(e.target.value)}
                                    maxLength="500"
                                    rows="2"
                                    placeholder="Ej. Práctica individual de programación / estudio"
                                />
                            </label>
                        </div>

                        <div className="modulo-subtitulo">
                            <h2>1. Horarios disponibles</h2>
                            <span>Elige una franja con puestos libres</span>
                        </div>

                        {consultando ? (
                            <p>Consultando disponibilidad...</p>
                        ) : franjas.length === 0 ? (
                            <p className="modulo-vacio">
                                No hay horarios configurados para este laboratorio en la fecha seleccionada.
                            </p>
                        ) : (
                            <div className="franjas-lista">
                                {franjas.map((franja) => {
                                    const sinCupos = franja.puestos_ocupados >= franja.capacidad;
                                    const deshabilitada = franja.estado !== 'LIBRE' || sinCupos;
                                    const claseEstado =
                                        franja.estado === 'LIBRE' && sinCupos
                                            ? 'reservada'
                                            : franja.estado.toLowerCase();

                                    return (
                                        <label
                                            key={franja.horario_id}
                                            className={`franja-opcion ${claseEstado}`}
                                        >
                                            <input
                                                type="radio"
                                                name="horario"
                                                value={franja.horario_id}
                                                checked={String(horarioId) === String(franja.horario_id)}
                                                onChange={(e) => {
                                                    setHorarioId(e.target.value);
                                                    setEquipoId('');
                                                }}
                                                disabled={deshabilitada}
                                            />
                                            <span>
                                                <strong>
                                                    {franja.hora_inicio} - {franja.hora_fin}
                                                </strong>
                                                <small>
                                                    {franja.estado === 'LIBRE'
                                                        ? sinCupos
                                                            ? 'Sin puestos libres'
                                                            : `Disponible (${franja.capacidad - franja.puestos_ocupados}/${franja.capacidad} puestos)`
                                                        : franja.detalle || franja.estado.replace('_', ' ')}
                                                </small>
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        )}

                        <div className="modulo-subtitulo" style={{ marginTop: '1.25rem' }}>
                            <h2>2. Selecciona un equipo</h2>
                            <span>
                                {horarioId
                                    ? 'Elige un equipo operativo disponible'
                                    : 'Primero selecciona una franja horaria'}
                            </span>
                        </div>

                        {!horarioId ? (
                            <p className="modulo-vacio">Selecciona una franja horaria arriba para ver los equipos.</p>
                        ) : equiposConEstado.length === 0 ? (
                            <p className="modulo-vacio">Este laboratorio no tiene equipos registrados.</p>
                        ) : (
                            <div className="franjas-lista">
                                {equiposConEstado.map((eq) => (
                                    <label
                                        key={eq.id}
                                        className={`franja-opcion ${eq.disponible ? 'libre' : 'reservada'}`}
                                    >
                                        <input
                                            type="radio"
                                            name="equipo"
                                            value={eq.id}
                                            checked={String(equipoId) === String(eq.id)}
                                            onChange={(e) => setEquipoId(e.target.value)}
                                            disabled={!eq.disponible}
                                        />
                                        <span>
                                            <strong>
                                                {eq.codigo} ({eq.tipo})
                                            </strong>
                                            <small>{eq.motivoNoDisponible}</small>
                                        </span>
                                    </label>
                                ))}
                            </div>
                        )}

                        <button
                            className="modulo-boton"
                            type="submit"
                            style={{ marginTop: '1.25rem' }}
                            disabled={enviando || !horarioId || !equipoId}
                        >
                            {enviando ? 'Confirmando reserva...' : 'Confirmar reserva'}
                        </button>
                    </form>
                )}
            </section>
        </PanelBase>
    );
}