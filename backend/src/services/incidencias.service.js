// Reglas de negocio de las incidencias: Docentes y Estudiantes reportan daños en un equipo
// y el Administrador actualiza el estado de la incidencia y del equipo.
const repo = require('../repositories/incidencias.repo');
const { aFecha, aHora } = require('./reservas.validaciones');
const avisos = require('./avisos.service');

const PRIORIDADES = ['BAJA', 'MEDIA', 'ALTA'];
const ESTADOS_INCIDENCIA = ['ABIERTA', 'EN_REVISION', 'RESUELTA'];
const ESTADOS_EQUIPO = ['OPERATIVO', 'DANADO', 'EN_REPARACION'];
const MAX_DESCRIPCION = 500;
const MAX_COMENTARIO = 500;

const ETIQUETA_INCIDENCIA = { ABIERTA: 'abierta', EN_REVISION: 'en revisión', RESUELTA: 'resuelta' };
const ETIQUETA_EQUIPO = { OPERATIVO: 'operativo', DANADO: 'dañado', EN_REPARACION: 'en reparación' };

const error = (status, mensaje) => Object.assign(new Error(mensaje), { status });
const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');

// Docente o Estudiante reporta un daño. La incidencia queda ABIERTA.
const reportar = (usuario, datos = {}) => {
  if (!['DOCENTE', 'ESTUDIANTE'].includes(usuario.rol)) {
    throw error(403, 'Solo docentes y estudiantes pueden reportar incidencias');
  }

  const equipoId = Number(datos.equipo_id);
  if (!equipoId) throw error(400, 'Debes elegir el equipo');

  const descripcion = texto(datos.descripcion);
  const prioridad = datos.prioridad === undefined || datos.prioridad === '' ? 'MEDIA' : datos.prioridad;

  const errores = [];
  if (!descripcion) errores.push('La descripción es obligatoria');
  else if (descripcion.length > MAX_DESCRIPCION) errores.push(`La descripción no puede pasar de ${MAX_DESCRIPCION} caracteres`);
  if (!PRIORIDADES.includes(prioridad)) errores.push(`La prioridad debe ser: ${PRIORIDADES.join(', ')}`);
  if (errores.length) throw error(400, errores.join('. '));

  if (!repo.obtenerEquipo(equipoId)) throw error(404, 'Equipo no encontrado');
  if (repo.abiertaDelUsuarioParaEquipo(usuario.id, equipoId)) {
    throw error(409, 'Ya reportaste este equipo y la incidencia sigue abierta');
  }

  const incidencia = repo.crear({ equipo_id: equipoId, usuario_id: usuario.id, descripcion, prioridad });

  // Nueva incidencia: avisa a los administradores
  avisos.avisarAdministradores(
    `Nueva incidencia ${prioridad} en ${incidencia.equipo_codigo} (${incidencia.laboratorio_nombre}), reportada por ${incidencia.usuario_nombre}`,
    { incidencia_id: incidencia.id }
  );

  return incidencia;
};

const misIncidencias = (usuario) => repo.listarPorUsuario(usuario.id);

const listar = (estado) => {
  if (estado && !ESTADOS_INCIDENCIA.includes(estado)) {
    throw error(400, `El estado debe ser: ${ESTADOS_INCIDENCIA.join(', ')}`);
  }
  return repo.listar(estado || null);
};

/**
 * El Administrador cambia el estado de la incidencia, su comentario y/o el estado del equipo.
 * datos: { estado, comentario_admin, estado_equipo }
 * Si el equipo pasa a DANADO o EN_REPARACION, se cancelan sus reservas de puesto que aún no empiezan.
 * Devuelve { incidencia, reservas_canceladas } (para avisar a quienes las tenían).
 */
const actualizar = (id, datos = {}, { ahora = new Date() } = {}) => {
  const incidencia = repo.obtenerPorId(Number(id));
  if (!incidencia) throw error(404, 'Incidencia no encontrada');

  const { estado, estado_equipo } = datos;
  const comentario = datos.comentario_admin === undefined ? undefined : texto(datos.comentario_admin);

  if (estado === undefined && estado_equipo === undefined && comentario === undefined) {
    throw error(400, 'No hay nada que actualizar');
  }

  const errores = [];
  if (estado !== undefined && !ESTADOS_INCIDENCIA.includes(estado)) errores.push(`El estado debe ser: ${ESTADOS_INCIDENCIA.join(', ')}`);
  if (estado_equipo !== undefined && !ESTADOS_EQUIPO.includes(estado_equipo)) errores.push(`El estado del equipo debe ser: ${ESTADOS_EQUIPO.join(', ')}`);
  if (comentario && comentario.length > MAX_COMENTARIO) errores.push(`El comentario no puede pasar de ${MAX_COMENTARIO} caracteres`);
  if (errores.length) throw error(400, errores.join('. '));

  const resultado = repo.transaccion(() => {
    let reservasCanceladas = [];

    if (estado_equipo !== undefined && estado_equipo !== incidencia.equipo_estado) {
      repo.actualizarEstadoEquipo(incidencia.equipo_id, estado_equipo);
      if (estado_equipo !== 'OPERATIVO') {
        reservasCanceladas = repo.cancelarReservasFuturasDeEquipo(
          incidencia.equipo_id,
          aFecha(ahora),
          aHora(ahora),
          `Reserva cancelada: el equipo ${incidencia.equipo_codigo} no está disponible`
        );
      }
    }

    const actualizada = repo.actualizar(incidencia.id, { estado, comentario_admin: comentario });
    return { incidencia: actualizada, reservas_canceladas: reservasCanceladas };
  });

  // Ya guardado todo: avisa al que reportó y a quienes perdieron su reserva
  const cambios = [];
  if (estado !== undefined && estado !== incidencia.estado) cambios.push(`ahora está ${ETIQUETA_INCIDENCIA[estado]}`);
  if (estado_equipo !== undefined && estado_equipo !== incidencia.equipo_estado) {
    cambios.push(`el equipo quedó ${ETIQUETA_EQUIPO[estado_equipo]}`);
  }
  if (comentario) cambios.push(`comentario del administrador: ${comentario}`);
  if (cambios.length) {
    avisos.avisarUsuario(
      incidencia.usuario_id,
      `Tu incidencia sobre ${incidencia.equipo_codigo}: ${cambios.join('; ')}`,
      { incidencia_id: incidencia.id }
    );
  }
  resultado.reservas_canceladas.forEach((r) =>
    avisos.avisarUsuario(
      r.usuario_id,
      `Tu reserva del ${r.fecha} de ${r.hora_inicio} a ${r.hora_fin} fue cancelada: el equipo ${incidencia.equipo_codigo} no está disponible`,
      { reserva_id: r.id }
    )
  );

  return resultado;
};

module.exports = { reportar, misIncidencias, listar, actualizar };
