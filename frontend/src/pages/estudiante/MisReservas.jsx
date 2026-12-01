import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PanelBase from '../../components/PanelBase';
import { opcionesEstudiante } from '../../layouts/menuEstudiante';
import { cancelarReserva, listarMisReservas } from '../../services/reservas.service';
import { mensajeDeError } from '../../services/laboratoriosService';
import '../modulos.css';

const etiquetas = {
    PENDIENTE: 'Pendiente',
    APROBADA: 'Confirmada',
    RECHAZADA: 'Rechazada',
    CANCELADA: 'Cancelada',
    FINALIZADA: 'Finalizada',
};

function fechaHoraActual() {
    const ahora = new Date();
    const dos = (n) => String(n).padStart(2, '0');
    const fecha = `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
    const hora = `${dos(ahora.getHours())}:${dos(ahora.getMinutes())}`;
    return { fecha, hora };
}

function esCancelable(reserva) {
    if (!['APROBADA', 'PENDIENTE'].includes(reserva.estado)) return false;
    const { fecha, hora } = fechaHoraActual();
    return reserva.fecha > fecha || (reserva.fecha === fecha && reserva.hora_inicio > hora);
}

export default function MisReservas() {
    const [reservas, setReservas] = useState([]);
    const [filtroEstado, setFiltroEstado] = useState('TODAS');
    const [cargando, setCargando] = useState(true);
    const [cancelandoId, setCancelandoId] = useState(null);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');

    async function cargar() {
        try {
            setReservas(await listarMisReservas());
        } catch (e) {
            setError(mensajeDeError(e));
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargar();
    }, []);

    const reservasFiltradas = useMemo(() => {
        if (filtroEstado === 'TODAS') return reservas;
        return reservas.filter((r) => r.estado === filtroEstado);
    }, [reservas, filtroEstado]);

    async function manejarCancelar(reserva) {
        const ok = window.confirm(
            `¿Seguro que deseas cancelar tu reserva en ${reserva.laboratorio_nombre} el ${reserva.fecha} (${reserva.hora_inicio} - ${reserva.hora_fin})?`
        );
        if (!ok) return;

        setError('');
        setExito('');
        setCancelandoId(reserva.id);
        try {
            const resp = await cancelarReserva(reserva.id);
            setExito(resp.mensaje || 'Reserva cancelada.');
            setReservas((prev) =>
                prev.map((r) => (r.id === reserva.id ? { ...r, estado: 'CANCELADA' } : r))
            );
        } catch (e) {
            setError(mensajeDeError(e));
        } finally {
            setCancelandoId(null);
        }
    }

    return (
        <PanelBase
            titulo="Consulta el historial de tus reservas y gestiona tus próximas prácticas."
            opciones={opcionesEstudiante}
            saludo={false}
        >
            <section className="modulo-pagina">
                <div className="modulo-encabezado">
                    <div>
                        <h1>Mis reservas</h1>
                        <p>Revisa tus reservas confirmadas, historial y cancela las que aún no inician.</p>
                    </div>
                    <Link className="modulo-boton" to="/estudiante/reservas">
                        Nueva reserva
                    </Link>
                </div>

                {error && <div className="modulo-alerta error">{error}</div>}
                {exito && <div className="modulo-alerta exito">{exito}</div>}

                <div className="modulo-tarjeta" style={{ marginBottom: '1rem' }}>
                    <div className="modulo-form-grid">
                        <label>
                            Filtrar por estado
                            <select
                                value={filtroEstado}
                                onChange={(e) => setFiltroEstado(e.target.value)}
                            >
                                <option value="TODAS">Todas ({reservas.length})</option>
                                <option value="APROBADA">Confirmadas</option>
                                <option value="CANCELADA">Canceladas</option>
                                <option value="FINALIZADA">Finalizadas</option>
                            </select>
                        </label>
                    </div>
                </div>

                {cargando ? (
                    <p>Cargando reservas...</p>
                ) : reservasFiltradas.length === 0 ? (
                    <div className="modulo-tarjeta modulo-vacio">
                        No tienes reservas registradas con ese criterio.
                    </div>
                ) : (
                    <div className="modulo-tabla-contenedor">
                        <table className="modulo-tabla">
                            <thead>
                                <tr>
                                    <th>Laboratorio</th>
                                    <th>Equipo</th>
                                    <th>Fecha</th>
                                    <th>Horario</th>
                                    <th>Motivo</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reservasFiltradas.map((r) => (
                                    <tr key={r.id}>
                                        <td>{r.laboratorio_nombre}</td>
                                        <td>{r.equipo_codigo ? `${r.equipo_codigo} (${r.equipo_tipo || 'PC'})` : '—'}</td>
                                        <td>{r.fecha}</td>
                                        <td>
                                            {r.hora_inicio} - {r.hora_fin}
                                        </td>
                                        <td>{r.motivo || '—'}</td>
                                        <td>
                                            <span className={`estado-pill ${String(r.estado).toLowerCase()}`}>
                                                {etiquetas[r.estado] || r.estado}
                                            </span>
                                        </td>
                                        <td>
                                            {esCancelable(r) ? (
                                                <button
                                                    type="button"
                                                    className="modulo-boton secundario"
                                                    disabled={cancelandoId === r.id}
                                                    onClick={() => manejarCancelar(r)}
                                                >
                                                    {cancelandoId === r.id ? 'Cancelando...' : 'Cancelar'}
                                                </button>
                                            ) : (
                                                '—'
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </PanelBase>
    );
}