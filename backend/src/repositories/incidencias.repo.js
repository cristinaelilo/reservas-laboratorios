// Consultas SQL de incidencias (daños reportados en los equipos).
const db = require('../db/connection');

// Incidencia con los datos que se muestran en pantalla (equipo, laboratorio y quién reportó)
const DETALLE = `
  SELECT i.id, i.equipo_id, i.usuario_id, i.descripcion, i.prioridad, i.estado, i.comentario_admin, i.creada_en,
         e.codigo AS equipo_codigo, e.tipo AS equipo_tipo, e.estado AS equipo_estado,
         l.id AS laboratorio_id, l.nombre AS laboratorio_nombre,
         u.nombre AS usuario_nombre, u.rol AS usuario_rol
  FROM incidencias i
  JOIN equipos e ON e.id = i.equipo_id
  JOIN laboratorios l ON l.id = e.laboratorio_id
  JOIN usuarios u ON u.id = i.usuario_id`;

// Abiertas primero, luego en revisión; dentro de cada grupo, las más urgentes y recientes
const ORDEN = `
  ORDER BY CASE i.estado WHEN 'ABIERTA' THEN 1 WHEN 'EN_REVISION' THEN 2 ELSE 3 END,
           CASE i.prioridad WHEN 'ALTA' THEN 1 WHEN 'MEDIA' THEN 2 ELSE 3 END,
           i.creada_en DESC, i.id DESC`;

// Ejecuta varias operaciones juntas: si una falla, no se guarda ninguna
const transaccion = (fn) => db.transaction(fn)();

const obtenerPorId = (id) => db.prepare(`${DETALLE} WHERE i.id = ?`).get(id);

const listar = (estado) =>
  estado
    ? db.prepare(`${DETALLE} WHERE i.estado = ? ${ORDEN}`).all(estado)
    : db.prepare(`${DETALLE} ${ORDEN}`).all();

const listarPorUsuario = (usuarioId) => db.prepare(`${DETALLE} WHERE i.usuario_id = ? ${ORDEN}`).all(usuarioId);

const obtenerEquipo = (id) => db.prepare('SELECT * FROM equipos WHERE id = ?').get(id);

// ¿El usuario ya reportó este equipo y la incidencia sigue sin resolverse?
const abiertaDelUsuarioParaEquipo = (usuarioId, equipoId) =>
  db
    .prepare("SELECT id FROM incidencias WHERE usuario_id = ? AND equipo_id = ? AND estado IN ('ABIERTA','EN_REVISION')")
    .get(usuarioId, equipoId);

const crear = ({ equipo_id, usuario_id, descripcion, prioridad }) => {
  const info = db
    .prepare('INSERT INTO incidencias (equipo_id, usuario_id, descripcion, prioridad) VALUES (?, ?, ?, ?)')
    .run(equipo_id, usuario_id, descripcion, prioridad);
  return obtenerPorId(info.lastInsertRowid);
};

const actualizar = (id, { estado, comentario_admin }) => {
  const actual = db.prepare('SELECT estado, comentario_admin FROM incidencias WHERE id = ?').get(id);
  db.prepare('UPDATE incidencias SET estado = ?, comentario_admin = ? WHERE id = ?').run(
    estado ?? actual.estado,
    comentario_admin === undefined ? actual.comentario_admin : comentario_admin,
    id
  );
  return obtenerPorId(id);
};

const actualizarEstadoEquipo = (equipoId, estado) =>
  db.prepare('UPDATE equipos SET estado = ? WHERE id = ?').run(estado, equipoId);

// Cancela las reservas de puesto que todavía no empiezan y usan este equipo.
// Devuelve las reservas canceladas para poder avisar a quienes las hicieron.
const cancelarReservasFuturasDeEquipo = (equipoId, hoy, hora, mensaje) => {
  const afectadas = db
    .prepare(
      `SELECT r.id, r.usuario_id, r.fecha, h.hora_inicio, h.hora_fin
       FROM reservas r JOIN horarios h ON h.id = r.horario_id
       WHERE r.equipo_id = ? AND r.tipo = 'PUESTO' AND r.estado IN ('PENDIENTE','APROBADA')
         AND (r.fecha > ? OR (r.fecha = ? AND h.hora_inicio > ?))
       ORDER BY r.fecha, h.hora_inicio`
    )
    .all(equipoId, hoy, hoy, hora);

  const cancelar = db.prepare("UPDATE reservas SET estado = 'CANCELADA', mensaje_admin = ? WHERE id = ?");
  afectadas.forEach((r) => cancelar.run(mensaje, r.id));
  return afectadas;
};

module.exports = {
  transaccion,
  obtenerPorId,
  listar,
  listarPorUsuario,
  obtenerEquipo,
  abiertaDelUsuarioParaEquipo,
  crear,
  actualizar,
  actualizarEstadoEquipo,
  cancelarReservasFuturasDeEquipo,
};
