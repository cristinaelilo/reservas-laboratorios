import { useEffect, useMemo, useState } from 'react';
import PanelBase from '../../components/PanelBase';
import { opcionesAdmin } from '../../layouts/menuAdmin';
import { obtenerReportes } from '../../services/reportes.service';
import { mensajeDeError } from '../../services/laboratoriosService';
import '../modulos.css';

const estadosEquipo = {
    OPERATIVO: 'Operativo',
    DANADO: 'Dañado',
    EN_REPARACION: 'En reparación',
};

export default function Reportes() {
    const [desde, setDesde] = useState('');
    const [hasta, setHasta] = useState('');
    const [datos, setDatos] = useState({
        resumen: {
            reservas: { total: 0, efectivas: 0, pendientes: 0, canceladas: 0 },
            incidencias: { total: 0, pendientes: 0 },
        },
        ocupacion: [],
        equipos_incidencias: [],
    });
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    async function cargar(filtros = { desde, hasta }) {
        setCargando(true);
        setError('');
        try {
            const resp = await obtenerReportes({ ...filtros, limite: 10 });
            setDatos(resp);
        } catch (e) {
            setError(mensajeDeError(e));
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargar({ desde: '', hasta: '' });
    }, []);

    function aplicarFiltros(e) {
        e.preventDefault();
        cargar({ desde, hasta });
    }

    function limpiarFiltros() {
        setDesde('');
        setHasta('');
        cargar({ desde: '', hasta: '' });
    }

    const maxReservasLab = useMemo(() => {
        if (!datos.ocupacion.length) return 1;
        return Math.max(1, ...datos.ocupacion.map((o) => o.total_reservas));
    }, [datos.ocupacion]);

    const maxIncidenciasEq = useMemo(() => {
        if (!datos.equipos_incidencias.length) return 1;
        return Math.max(1, ...datos.equipos_incidencias.map((eq) => eq.total_incidencias));
    }, [datos.equipos_incidencias]);

    return (
        <PanelBase
            titulo="Analiza la ocupación de laboratorios y el estado de los equipos."
            opciones={opcionesAdmin}
            saludo={false}
        >
            <section className="modulo-pagina">
                <div className="modulo-encabezado">
                    <div>
                        <h1>Reportes del sistema</h1>
                        <p>Ocupación efectiva por laboratorio y ranking de equipos con más incidencias.</p>
                    </div>
                </div>

                {error && <div className="modulo-alerta error">{error}</div>}

                {/* Filtro por rango de fechas para ocupación */}
                <form className="modulo-tarjeta" onSubmit={aplicarFiltros} style={{ marginBottom: '1rem' }}>
                    <div className="modulo-form-grid">
                        <label>
                            Desde
                            <input
                                type="date"
                                value={desde}
                                onChange={(e) => setDesde(e.target.value)}
                            />
                        </label>
                        <label>
                            Hasta
                            <input
                                type="date"
                                value={hasta}
                                onChange={(e) => setHasta(e.target.value)}
                            />
                        </label>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
                        <button className="modulo-boton" type="submit" disabled={cargando}>
                            Filtrar ocupación
                        </button>
                        {(desde || hasta) && (
                            <button
                                type="button"
                                className="modulo-boton secundario"
                                onClick={limpiarFiltros}
                                disabled={cargando}
                            >
                                Limpiar fechas
                            </button>
                        )}
                    </div>
                </form>

                {/* Tarjetas de resumen */}
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                        gap: '1rem',
                        marginBottom: '1.25rem',
                    }}
                >
                    <div className="modulo-tarjeta">
                        <small>Reservas efectivas</small>
                        <h2 style={{ margin: '0.35rem 0 0' }}>{datos.resumen.reservas.efectivas}</h2>
                        <small>De {datos.resumen.reservas.total} registradas</small>
                    </div>
                    <div className="modulo-tarjeta">
                        <small>Solicitudes pendientes</small>
                        <h2 style={{ margin: '0.35rem 0 0' }}>{datos.resumen.reservas.pendientes}</h2>
                        <small>Por revisar</small>
                    </div>
                    <div className="modulo-tarjeta">
                        <small>Incidencias totales</small>
                        <h2 style={{ margin: '0.35rem 0 0' }}>{datos.resumen.incidencias.total}</h2>
                        <small>{datos.resumen.incidencias.pendientes} sin resolver</small>
                    </div>
                </div>

                {cargando ? (
                    <p>Generando reportes...</p>
                ) : (
                    <>
                        {/* SECCIÓN 1: Ocupación por laboratorio */}
                        <div className="modulo-tarjeta" style={{ marginBottom: '1.25rem' }}>
                            <div className="modulo-subtitulo">
                                <h2>Ocupación por laboratorio</h2>
                                <span>Reservas aprobadas y finalizadas</span>
                            </div>

                            {datos.ocupacion.length === 0 ? (
                                <p className="modulo-vacio">No hay laboratorios registrados.</p>
                            ) : (
                                <>
                                    {/* Gráfico de barras */}
                                    <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.25rem' }}>
                                        {datos.ocupacion.map((lab) => {
                                            const ancho = Math.round((lab.total_reservas / maxReservasLab) * 100);
                                            return (
                                                <div key={lab.laboratorio_id}>
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            fontSize: '0.9rem',
                                                            marginBottom: '0.25rem',
                                                        }}
                                                    >
                                                        <strong>{lab.laboratorio_nombre}</strong>
                                                        <span>
                                                            {lab.total_reservas} reserva(s) ({lab.participacion_pct}%)
                                                        </span>
                                                    </div>
                                                    <div
                                                        style={{
                                                            background: '#e5e7eb',
                                                            borderRadius: '999px',
                                                            height: '12px',
                                                            overflow: 'hidden',
                                                        }}
                                                    >
                                                        <div
                                                            style={{
                                                                width: `${ancho}%`,
                                                                background: '#1e3a8a',
                                                                height: '100%',
                                                                borderRadius: '999px',
                                                                transition: 'width 0.3s ease',
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Tabla de detalle */}
                                    <div className="modulo-tabla-contenedor">
                                        <table className="modulo-tabla">
                                            <thead>
                                                <tr>
                                                    <th>Laboratorio</th>
                                                    <th>Ubicación</th>
                                                    <th>Capacidad</th>
                                                    <th>Lab. completo</th>
                                                    <th>Puestos</th>
                                                    <th>Total reservas</th>
                                                    <th>Participación</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {datos.ocupacion.map((lab) => (
                                                    <tr key={lab.laboratorio_id}>
                                                        <td>{lab.laboratorio_nombre}</td>
                                                        <td>{lab.ubicacion}</td>
                                                        <td>{lab.capacidad} puestos</td>
                                                        <td>{lab.reservas_laboratorio}</td>
                                                        <td>{lab.reservas_puesto}</td>
                                                        <td>
                                                            <strong>{lab.total_reservas}</strong>
                                                        </td>
                                                        <td>{lab.participacion_pct}%</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* SECCIÓN 2: Equipos con más incidencias */}
                        <div className="modulo-tarjeta">
                            <div className="modulo-subtitulo">
                                <h2>Equipos con más incidencias</h2>
                                <span>Top equipos con reportes registrados</span>
                            </div>

                            {datos.equipos_incidencias.length === 0 ? (
                                <p className="modulo-vacio">No se han reportado incidencias en equipos todavía.</p>
                            ) : (
                                <>
                                    {/* Gráfico de barras */}
                                    <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.25rem' }}>
                                        {datos.equipos_incidencias.map((eq) => {
                                            const ancho = Math.round((eq.total_incidencias / maxIncidenciasEq) * 100);
                                            return (
                                                <div key={eq.equipo_id}>
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            fontSize: '0.9rem',
                                                            marginBottom: '0.25rem',
                                                        }}
                                                    >
                                                        <strong>
                                                            {eq.equipo_codigo} — {eq.laboratorio_nombre}
                                                        </strong>
                                                        <span>{eq.total_incidencias} incidencia(s)</span>
                                                    </div>
                                                    <div
                                                        style={{
                                                            background: '#e5e7eb',
                                                            borderRadius: '999px',
                                                            height: '12px',
                                                            overflow: 'hidden',
                                                        }}
                                                    >
                                                        <div
                                                            style={{
                                                                width: `${ancho}%`,
                                                                background: '#b91c1c',
                                                                height: '100%',
                                                                borderRadius: '999px',
                                                                transition: 'width 0.3s ease',
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Tabla de detalle */}
                                    <div className="modulo-tabla-contenedor">
                                        <table className="modulo-tabla">
                                            <thead>
                                                <tr>
                                                    <th>Equipo</th>
                                                    <th>Tipo</th>
                                                    <th>Laboratorio</th>
                                                    <th>Estado actual</th>
                                                    <th>Abiertas</th>
                                                    <th>En revisión</th>
                                                    <th>Resueltas</th>
                                                    <th>Total</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {datos.equipos_incidencias.map((eq) => (
                                                    <tr key={eq.equipo_id}>
                                                        <td>
                                                            <strong>{eq.equipo_codigo}</strong>
                                                        </td>
                                                        <td>{eq.equipo_tipo}</td>
                                                        <td>{eq.laboratorio_nombre}</td>
                                                        <td>{estadosEquipo[eq.equipo_estado] || eq.equipo_estado}</td>
                                                        <td>{eq.abiertas}</td>
                                                        <td>{eq.en_revision}</td>
                                                        <td>{eq.resueltas}</td>
                                                        <td>
                                                            <strong>{eq.total_incidencias}</strong>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </>
                            )}
                        </div>
                    </>
                )}
            </section>
        </PanelBase>
    );
}