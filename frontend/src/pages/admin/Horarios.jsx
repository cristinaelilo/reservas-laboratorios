import { useEffect, useState } from 'react';
import PanelBase from '../../components/PanelBase';
import { opcionesAdmin } from '../../layouts/menuAdmin';
import { listarLaboratorios } from '../../services/laboratoriosService';
import { horariosService } from '../../services/horarios.service';
import './Horarios.css';

const DIAS_SEMANA = [
    { id: 1, nombre: 'Lunes' },
    { id: 2, nombre: 'Martes' },
    { id: 3, nombre: 'Miércoles' },
    { id: 4, nombre: 'Jueves' },
    { id: 5, nombre: 'Viernes' },
    { id: 6, nombre: 'Sábado' },
    { id: 7, nombre: 'Domingo' },
];

const FORM_INICIAL = {
    dia_semana: 1,
    hora_inicio: '07:00',
    hora_fin: '09:00',
};

export default function Horarios() {
    const [laboratorios, setLaboratorios] = useState([]);
    const [labSeleccionado, setLabSeleccionado] = useState('');
    const [horarios, setHorarios] = useState([]);

    const [cargandoLabs, setCargandoLabs] = useState(true);
    const [cargandoHorarios, setCargandoHorarios] = useState(false);
    const [error, setError] = useState('');

    const [modalAbierto, setModalAbierto] = useState(false);
    const [editando, setEditando] = useState(null);
    const [form, setForm] = useState(FORM_INICIAL);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        listarLaboratorios()
            .then((labs) => {
                setLaboratorios(labs);
                if (labs.length > 0) {
                    setLabSeleccionado(String(labs[0].id));
                }
            })
            .catch((err) => {
                setError(err.response?.data?.mensaje || 'Error al cargar laboratorios');
            })
            .finally(() => setCargandoLabs(false));
    }, []);

    const cargarHorarios = async (labId) => {
        if (!labId) return;
        try {
            setCargandoHorarios(true);
            setError('');
            const data = await horariosService.listarPorLaboratorio(labId);
            setHorarios(data);
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al cargar los horarios');
        } finally {
            setCargandoHorarios(false);
        }
    };

    useEffect(() => {
        if (labSeleccionado) {
            cargarHorarios(labSeleccionado);
        }
    }, [labSeleccionado]);

    const abrirModalCrear = () => {
        setEditando(null);
        setForm(FORM_INICIAL);
        setModalAbierto(true);
    };

    const abrirModalEditar = (franja) => {
        setEditando(franja);
        setForm({
            dia_semana: franja.dia_semana,
            hora_inicio: franja.hora_inicio,
            hora_fin: franja.hora_fin,
        });
        setModalAbierto(true);
    };

    const cerrarModal = () => {
        setModalAbierto(false);
        setEditando(null);
        setForm(FORM_INICIAL);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setGuardando(true);
            setError('');

            if (editando) {
                await horariosService.actualizar(editando.id, {
                    dia_semana: Number(form.dia_semana),
                    hora_inicio: form.hora_inicio,
                    hora_fin: form.hora_fin,
                });
            } else {
                await horariosService.crear({
                    laboratorio_id: Number(labSeleccionado),
                    dia_semana: Number(form.dia_semana),
                    hora_inicio: form.hora_inicio,
                    hora_fin: form.hora_fin,
                });
            }

            cerrarModal();
            await cargarHorarios(labSeleccionado);
        } catch (err) {
            setError(err.response?.data?.mensaje || 'No se pudo guardar la franja horaria');
        } finally {
            setGuardando(false);
        }
    };

    const handleEliminar = async (franja) => {
        if (!window.confirm(`¿Eliminar franja ${franja.hora_inicio} - ${franja.hora_fin}?`)) return;
        try {
            setError('');
            await horariosService.eliminar(franja.id);
            await cargarHorarios(labSeleccionado);
        } catch (err) {
            setError(err.response?.data?.mensaje || 'No se pudo eliminar la franja horaria');
        }
    };

    return (
        <PanelBase titulo="Horarios por laboratorio" opciones={opcionesAdmin} saludo={false}>
            <div className="horarios-page">
                <div className="horarios-top">
                    <div>
                        <h1 className="horarios-title">Horarios</h1>
                        <p className="horarios-subtitle">
                            Configura las franjas disponibles de cada laboratorio por día de la semana.
                        </p>
                    </div>
                    <button
                        className="btn-labu btn-labu-primary"
                        onClick={abrirModalCrear}
                        disabled={!labSeleccionado}
                    >
                        + Nueva Franja Horaria
                    </button>
                </div>

                {error && <div className="alerta-error">{error}</div>}

                <div className="horarios-selector-bar">
                    <label htmlFor="select-lab">Laboratorio:</label>
                    <select
                        id="select-lab"
                        className="horarios-select-lab"
                        value={labSeleccionado}
                        onChange={(e) => setLabSeleccionado(e.target.value)}
                        disabled={cargandoLabs || laboratorios.length === 0}
                    >
                        {laboratorios.length === 0 ? (
                            <option value="">No hay laboratorios registrados</option>
                        ) : (
                            laboratorios.map((lab) => (
                                <option key={lab.id} value={lab.id}>
                                    {lab.nombre} ({lab.ubicacion})
                                </option>
                            ))
                        )}
                    </select>
                </div>

                {cargandoLabs || cargandoHorarios ? (
                    <div className="estado-vacio">Cargando horarios...</div>
                ) : !labSeleccionado ? (
                    <div className="estado-vacio">Crea primero un laboratorio para configurar sus horarios.</div>
                ) : (
                    <div className="horarios-grid-dias">
                        {DIAS_SEMANA.map((dia) => {
                            const franjasDia = horarios.filter((h) => h.dia_semana === dia.id);
                            return (
                                <div key={dia.id} className="dia-card">
                                    <div className="dia-card-header">
                                        <span>{dia.nombre}</span>
                                        <span className="dia-badge">{franjasDia.length}</span>
                                    </div>

                                    {franjasDia.length === 0 ? (
                                        <div className="dia-vacio">Sin franjas configuradas</div>
                                    ) : (
                                        <div className="dia-franjas">
                                            {franjasDia.map((f) => (
                                                <div key={f.id} className="franja-item">
                                                    <span className="franja-horas">
                                                        {f.hora_inicio} – {f.hora_fin}
                                                    </span>
                                                    <div className="franja-acciones">
                                                        <button
                                                            type="button"
                                                            className="btn-labu btn-labu-ghost"
                                                            onClick={() => abrirModalEditar(f)}
                                                        >
                                                            Editar
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn-labu btn-labu-danger"
                                                            onClick={() => handleEliminar(f)}
                                                        >
                                                            Eliminar
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {modalAbierto && (
                    <div className="modal-backdrop">
                        <div className="modal-card">
                            <h2>{editando ? 'Editar Franja Horaria' : 'Nueva Franja Horaria'}</h2>
                            <form onSubmit={handleSubmit}>
                                <div className="form-grupo">
                                    <label>Día de la semana</label>
                                    <select
                                        value={form.dia_semana}
                                        onChange={(e) => setForm({ ...form, dia_semana: Number(e.target.value) })}
                                    >
                                        {DIAS_SEMANA.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-grupo">
                                    <label>Hora de inicio</label>
                                    <input
                                        type="time"
                                        required
                                        value={form.hora_inicio}
                                        onChange={(e) => setForm({ ...form, hora_inicio: e.target.value })}
                                    />
                                </div>

                                <div className="form-grupo">
                                    <label>Hora de fin</label>
                                    <input
                                        type="time"
                                        required
                                        value={form.hora_fin}
                                        onChange={(e) => setForm({ ...form, hora_fin: e.target.value })}
                                    />
                                </div>

                                <div className="modal-acciones">
                                    <button
                                        type="button"
                                        className="btn-labu btn-labu-ghost"
                                        onClick={cerrarModal}
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-labu btn-labu-primary"
                                        disabled={guardando}
                                    >
                                        {guardando ? 'Guardando...' : 'Guardar'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </PanelBase>
    );
}