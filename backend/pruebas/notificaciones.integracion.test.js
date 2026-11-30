// Pruebas de los avisos internos de solicitudes e incidencias.
//   node --test pruebas/notificaciones.integracion.test.js
// Usan una base APARTE (data/test.db), no tocan tu base de desarrollo.
process.env.DB_PATH = './data/test.db';

const { test, beforeEach } = require('node:test');
const assert = require('node:assert');

require('../src/db/init');
require('../src/db/seed');

const db = require('../src/db/connection');
const notificacionesService = require('../src/services/notificaciones.service');
const { solicitarLaboratorio } = require('../src/services/solicitudes.service');
const { reportar, actualizar } = require('../src/services/incidencias.service');

// Usuarios del seed: 1 admin, 2 docente, 3 estudiante, 5 estudiante2
const DOCENTE = { id: 2, rol: 'DOCENTE' };
const EST1 = { id: 3, rol: 'ESTUDIANTE' };
const EST2 = { id: 5, rol: 'ESTUDIANTE' };

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const futuro = (dia, extra = 8) => {
  const d = new Date();
  d.setDate(d.getDate() + extra);
  while ((d.getDay() || 7) !== dia) d.setDate(d.getDate() + 1);
  return iso(d);
};
const lunes = futuro(1);
const franja = db.prepare('SELECT * FROM horarios WHERE laboratorio_id = 1 AND dia_semana = 1 ORDER BY hora_inicio').get();
const de = (usuarioId) => db.prepare('SELECT * FROM notificaciones WHERE usuario_id = ? ORDER BY id').all(usuarioId);
const total = () => db.prepare('SELECT COUNT(*) AS n FROM notificaciones').get().n;

beforeEach(() => {
  db.exec("DELETE FROM notificaciones; DELETE FROM incidencias; DELETE FROM reservas; DELETE FROM usuarios WHERE correo LIKE 'extra%'; UPDATE equipos SET estado = 'OPERATIVO' WHERE id <> 5");
});

test('una solicitud de docente avisa al administrador con su reserva', () => {
  const r = solicitarLaboratorio(DOCENTE, { laboratorio_id: 1, horario_id: franja.id, fecha: lunes, asignatura: 'Programación Web', motivo: 'Práctica' });
  const avisosAdmin = de(1);
  assert.strictEqual(avisosAdmin.length, 1);
  assert.strictEqual(avisosAdmin[0].reserva_id, r.id);
  assert.strictEqual(avisosAdmin[0].leida, 0);
  assert.match(avisosAdmin[0].mensaje, /Docente Demo/);
  assert.match(avisosAdmin[0].mensaje, /Laboratorio de Computación 1/);
  assert.match(avisosAdmin[0].mensaje, /Programación Web/);
  assert.strictEqual(de(2).length, 0); // el docente no recibe nada
});

test('avisa a todos los administradores activos y no a los inactivos', () => {
  const hash = db.prepare('SELECT password_hash FROM usuarios WHERE id = 1').get().password_hash;
  const insertar = db.prepare("INSERT INTO usuarios (nombre, correo, password_hash, rol, activo) VALUES (?, ?, ?, 'ADMIN', ?)");
  const activo = insertar.run('Admin Dos', 'extra1@lab.edu.ec', hash, 1).lastInsertRowid;
  const inactivo = insertar.run('Admin Baja', 'extra2@lab.edu.ec', hash, 0).lastInsertRowid;
  solicitarLaboratorio(DOCENTE, { laboratorio_id: 1, horario_id: franja.id, fecha: lunes, asignatura: 'Redes', motivo: 'Práctica' });
  assert.strictEqual(de(1).length, 1);
  assert.strictEqual(de(activo).length, 1);
  assert.strictEqual(de(inactivo).length, 0);
});

test('una solicitud rechazada por las reglas no genera avisos', () => {
  assert.throws(() => solicitarLaboratorio(DOCENTE, { laboratorio_id: 1, horario_id: franja.id, fecha: '2020-01-06', asignatura: 'x', motivo: 'y' }));
  assert.strictEqual(total(), 0);
});

test('reportar una incidencia avisa a los administradores', () => {
  const i = reportar(EST1, { equipo_id: 1, descripcion: 'No enciende', prioridad: 'ALTA' });
  const avisosAdmin = de(1);
  assert.strictEqual(avisosAdmin.length, 1);
  assert.strictEqual(avisosAdmin[0].incidencia_id, i.id);
  assert.match(avisosAdmin[0].mensaje, /ALTA/);
  assert.match(avisosAdmin[0].mensaje, /PC-L1-01/);
  assert.match(avisosAdmin[0].mensaje, /Estudiante Demo/);
  assert.strictEqual(de(3).length, 0);
});

test('actualizar avisa al que reportó y a los estudiantes cuya reserva se canceló', () => {
  const h = franja;
  const reserva = db
    .prepare("INSERT INTO reservas (usuario_id, laboratorio_id, horario_id, equipo_id, fecha, tipo, estado) VALUES (5, 1, ?, 1, ?, 'PUESTO', 'APROBADA')")
    .run(h.id, lunes).lastInsertRowid;
  const i = reportar(EST1, { equipo_id: 1, descripcion: 'Se apaga solo' });
  db.exec('DELETE FROM notificaciones');

  actualizar(i.id, { estado: 'EN_REVISION', estado_equipo: 'DANADO', comentario_admin: 'Lo cambiamos' });

  const alReportante = de(3);
  assert.strictEqual(alReportante.length, 1);
  assert.strictEqual(alReportante[0].incidencia_id, i.id);
  assert.match(alReportante[0].mensaje, /en revisión/);
  assert.match(alReportante[0].mensaje, /dañado/);
  assert.match(alReportante[0].mensaje, /Lo cambiamos/);

  const alEstudiante = de(5);
  assert.strictEqual(alEstudiante.length, 1);
  assert.strictEqual(alEstudiante[0].reserva_id, reserva);
  assert.match(alEstudiante[0].mensaje, /cancelada/);
  assert.match(alEstudiante[0].mensaje, /PC-L1-01/);

  assert.strictEqual(de(1).length, 0); // el administrador no se avisa a sí mismo
});

test('actualizar sin cambios reales no genera avisos', () => {
  const i = reportar(EST1, { equipo_id: 2, descripcion: 'Teclado' });
  db.exec('DELETE FROM notificaciones');
  actualizar(i.id, { estado: 'ABIERTA' }); // sigue igual
  assert.strictEqual(total(), 0);
});

test('si falla el aviso, la solicitud y la incidencia se guardan igual', () => {
  const original = notificacionesService.crearNotificacion;
  const consola = console.error;
  notificacionesService.crearNotificacion = () => { throw new Error('falla simulada'); };
  console.error = () => {};
  try {
    const r = solicitarLaboratorio(DOCENTE, { laboratorio_id: 1, horario_id: franja.id, fecha: lunes, asignatura: 'Redes', motivo: 'Práctica' });
    assert.strictEqual(r.estado, 'PENDIENTE');
    const i = reportar(EST1, { equipo_id: 3, descripcion: 'Falla' });
    assert.strictEqual(i.estado, 'ABIERTA');
    const resultado = actualizar(i.id, { estado: 'RESUELTA' });
    assert.strictEqual(resultado.incidencia.estado, 'RESUELTA');
  } finally {
    notificacionesService.crearNotificacion = original;
    console.error = consola;
  }
  assert.strictEqual(total(), 0);
});
