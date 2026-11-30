import { useEffect, useState } from 'react';
import PanelBase from '../../components/PanelBase';
import { opcionesAdmin } from '../../layouts/menuAdmin';
import { listarLaboratorios } from '../../services/laboratoriosService';
import { bloqueosService } from '../../services/bloqueos.service';
import './Bloqueos.css';

const ETIQUETA_TIPO = {
    CLASE_FIJA: 'Clase fija',
    MANTENIMIENTO: 'Mantenimiento',
    FERIADO: 'Feriado',
};

const FORM_INICIAL = {
    laboratorio_id: 'TODOS',
    fecha: '',
    hora_inicio: '07:00',
    hora_fin: '09:00',
    tipo: 'MANTENIMIENTO',
    motivo: '',
};

export default function Bloqueos() {
    const [bloqueos, setBloqueos] = useState([]);
    const [laboratorios, setLaboratorios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const [filtroLab, setFiltroLab] = useState('todos');
    const [filtroFecha, setFiltroFecha] = useState('');

    const [modalAbierto, setModalAbierto] = useState(false);
    const [editando, setEditando] = useState(null);
    const [form, setForm] = useState(FORM_INICIAL);
    const [guardando, setGuardando] = useState(false);

    const cargarDatos = async () => {
        try {
            setCargando(true);
            setError('');
            const [listaBloqueos, listaLabs] = await Promise.all([
                bloqueosService.listar({ laboratorio_id: filtroLab, fecha: filtroFecha }),
                listarLaboratorios(),
            ]);
            setBloqueos(listaBloqueos);
            setLaboratorios(listaLabs);
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al cargar los bloqueos');
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, [filtroLab, filtroFecha]);

    const abrirModalCrear = () => {
        setEditando(null);
        setForm(FORM_INICIAL);
        setModalAbierto(true);
    };

    const abrirModalEditar = (bloqueo) => {
        setEditando(bloqueo);
        setForm({
            laboratorio_id: bloqueo.laboratorio_id ? String(bloqueo.laboratorio_id) : 'TODOS',
            fecha: bloqueo.fecha,
            hora_inicio: bloqueo.hora_inicio,
            hora_fin: bloqueo.hora_fin,
            tipo: bloqueo.tipo,
            motivo: bloqueo.motivo || '',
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

            const payload = {
                laboratorio_id: form.laboratorio_id === 'TODOS' ? null : Number(form.laboratorio_id),
                fecha: form.fecha,
                hora_inicio: form.hora_inicio,
                hora_fin: form.hora_fin,
                tipo: form.tipo,
                motivo: form.motivo,
            };

            if (editando) {
                await bloqueosService.actualizar(editando.id, payload);
            } else {
                await bloqueosService.crear(payload);
            }

            cerrarModal();
            await cargarDatos();
        } catch (err) {
            setError(err.response?.data?.mensaje || 'No se pudo guardar el bloqueo');
        } finally {
            setGuardando(false);
        }
    };

    const handleEliminar = async (bloqueo) => {
        if (!window.confirm('¿Eliminar este bloqueo de horario?')) return;
        try {
            setError('');
            await bloqueosService.eliminar(bloqueo.id);
            await cargarDatos();
        } catch (err) {
            setError(err.response?.data?.mensaje || 'No se pudo eliminar el bloqueo');
        }
    };

    return (
        <PanelBase titulo="Bloqueos y mantenimiento" opciones={opcionesAdmin} saludo={false}>
            <div className="bloqueos-page">
                <div className="bloqueos-top">
                    <div>
                        <h1 className="bloqueos-title">Bloqueos</h1>
                        <p className="bloqueos-subtitle">
                            Restringe reservas por mantenimiento, feriados o clases fijas.
                        </p>
                    </div>
                    <button className="btn-labu btn-labu-primary" onClick={abrirModalCrear}>
                        + Nuevo Bloqueo
                    </button>
                </div>

                {error && <div className="alerta-error">{error}</div>}

                <div className="bloqueos-toolbar">
                    <select
                        className="bloqueos-select"
                        value={filtroLab}
                        onChange={(e) => setFiltroLab(e.target.value)}
                    >
                        <option value="todos">Todos los alcances</option>
                        <option value="global">Solo bloqueos globales (todos los labs)</option>
                        {laboratorios.map((lab) => (
                            <option key={lab.id} value={lab.id}>
                                {lab.nombre}
                            </option>
                        ))}
                    </select>

                    <input
                        type="date"
                        className="bloqueos-date"
                        value={filtroFecha}
                        onChange={(e) => setFiltroFecha(e.target.value)}
                    />

                    {filtroFecha && (
                        <button
                            type="button"
                            className="btn-labu btn-labu-ghost"
                            onClick={() => setFiltroFecha('')}
                        >
                            Limpiar fecha
                        </button>
                    )}
                </div>

                <div className="bloqueos-card">
                    {cargando ? (
                        <div className="estado-vacio">Cargando bloqueos...</div>
                    ) : bloqueos.length === 0 ? (
                        <div className="estado-vacio">No hay bloqueos registrados con esos filtros.</div>
                    ) : (
                        bloqueos.map((b) => (
                            <div key={b.id} className="bloqueo-row">
                                <div className="bloqueo-info">
                                    <span className="bloqueo-principal">
                                        {b.laboratorio_nombre || 'Todos los laboratorios'} · {b.fecha} ({b.hora_inicio} – {b.hora_fin})
                                    </span>
                                    <span className="bloqueo-detalle">
                                        {b.motivo || 'Sin motivo especificado'}
                                    </span>
                                </div>

                                <div className="bloqueo-meta">
                                    <span className={`pill-tipo pill-${b.tipo}`}>
                                        {ETIQUETA_TIPO[b.tipo] || b.tipo}
                                    </span>
                                    <button
                                        type="button"
                                        className="btn-labu btn-labu-ghost"
                                        onClick={() => abrirModalEditar(b)}
                                    >
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-labu btn-labu-danger"
                                        onClick={() => handleEliminar(b)}
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {modalAbierto && (
                    <div className="modal-backdrop">
                        <div className="modal-card">
                            <h2>{editando ? 'Editar Bloqueo' : 'Nuevo Bloqueo'}</h2>
                            <form onSubmit={handleSubmit}>
                                <div className="form-grupo">
                                    <label>Laboratorio afectado</label>
                                    <select
                                        value={form.laboratorio_id}
                                        onChange={(e) => setForm({ ...form, laboratorio_id: e.target.value })}
                                    >
                                        <option value="TODOS">Todos los laboratorios (Global)</option>
                                        {laboratorios.map((lab) => (
                                            <option key={lab.id} value={lab.id}>
                                                {lab.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-grupo">
                                    <label>Tipo de bloqueo</label>
                                    <select
                                        value={form.tipo}
                                        onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                                    >
                                        <option value="MANTENIMIENTO">Mantenimiento</option>
                                        <option value="FERIADO">Feriado</option>
                                        <option value="CLASE_FIJA">Clase fija</option>
                                    </select>
                                </div>

                                <div className="form-grupo">
                                    <label>Fecha</label>
                                    <input
                                        type="date"
                                        required
                                        value={form.fecha}
                                        onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                                    />
                                </div>

                                <div className="form-fila-dos">
                                    <div className="form-grupo">
                                        <label>Hora inicio</label>
                                        <input
                                            type="time"
                                            required
                                            value={form.hora_inicio}
                                            onChange={(e) => setForm({ ...form, hora_inicio: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-grupo">
                                        <label>Hora fin</label>
                                        <input
                                            type="time"
                                            required
                                            value={form.hora_fin}
                                            onChange={(e) => setForm({ ...form, hora_fin: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="form-grupo">
                                    <label>Motivo (opcional)</label>
                                    <textarea
                                        rows="2"
                                        placeholder="Ej. Actualización de equipos, Feriado nacional..."
                                        value={form.motivo}
                                        onChange={(e) => setForm({ ...form, motivo: e.target.value })}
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