// Pruebas de la solicitud de laboratorio del Docente.
//   node --test pruebas/solicitudes.service.test.js
// Usan una base APARTE (data/test.db), no tocan tu base de desarrollo.
process.env.DB_PATH = './data/test.db';

const { test, beforeEach } = require('node:test');
const assert = require('node:assert');

require('../src/db/init');
require('../src/db/seed');

const db = require('../src/db/connection');
const { solicitarLaboratorio, misReservas } = require('../src/services/solicitudes.service');

// Usuarios del seed: 1 admin, 2 docente, 3 estudiante, 4 docente2
const DOCENTE = { id: 2, rol: 'DOCENTE' };
const DOCENTE2 = { id: 4, rol: 'DOCENTE' };
const ESTUDIANTE = { id: 3, rol: 'ESTUDIANTE' };

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const futuro = (dia, extra = 8) => {
  const d = new Date();
  d.setDate(d.getDate() + extra);
  while ((d.getDay() || 7) !== dia) d.setDate(d.getDate() + 1);
  return iso(d);
};
const franja = (lab, dia, n = 0) =>
  db.prepare('SELECT * FROM horarios WHERE laboratorio_id = ? AND dia_semana = ? ORDER BY hora_inicio').all(lab, dia)[n];

const lunes = futuro(1);
const h = franja(1, 1, 0);
const datos = { laboratorio_id: 1, horario_id: h.id, fecha: lunes, asignatura: 'Programación Web', motivo: 'Práctica de React' };

const rechaza = (usuario, d, status, texto) =>
  assert.throws(() => solicitarLaboratorio(usuario, d), (e) => e.status === status && e.message.includes(texto));

beforeEach(() => db.exec('DELETE FROM reservas'));

test('crea la solicitud en estado PENDIENTE con sus datos', () => {
  const r = solicitarLaboratorio(DOCENTE, datos);
  assert.strictEqual(r.estado, 'PENDIENTE');
  assert.strictEqual(r.tipo, 'LABORATORIO');
  assert.strictEqual(r.equipo_id, null);
  assert.strictEqual(r.usuario_id, 2);
  assert.strictEqual(r.laboratorio_nombre, 'Laboratorio de Computación 1');
  assert.strictEqual(r.hora_inicio, h.hora_inicio);
  assert.strictEqual(r.asignatura, 'Programación Web');
});

test('limpia espacios en asignatura y motivo', () => {
  const r = solicitarLaboratorio(DOCENTE, { ...datos, asignatura: '  Redes  ', motivo: '  Práctica  ' });
  assert.strictEqual(r.asignatura, 'Redes');
  assert.strictEqual(r.motivo, 'Práctica');
});

test('exige asignatura y motivo', () => {
  rechaza(DOCENTE, { ...datos, asignatura: '  ' }, 400, 'asignatura es obligatoria');
  rechaza(DOCENTE, { ...datos, motivo: '' }, 400, 'motivo es obligatorio');
  rechaza(DOCENTE, { ...datos, asignatura: undefined, motivo: undefined }, 400, 'asignatura es obligatoria');
  rechaza(DOCENTE, { ...datos, motivo: 'x'.repeat(501) }, 400, 'motivo no puede pasar');
});

test('un estudiante no puede solicitar un laboratorio completo', () => {
  rechaza(ESTUDIANTE, datos, 403, 'docente');
});

test('rechaza fecha pasada y datos faltantes', () => {
  rechaza(DOCENTE, { ...datos, fecha: '2020-01-06' }, 409, 'pasada');
  rechaza(DOCENTE, { ...datos, laboratorio_id: undefined }, 400, 'Faltan datos');
  rechaza(DOCENTE, { ...datos, horario_id: '' }, 400, 'Faltan datos');
});

test('rechaza si ya hay una reserva completa aprobada en esa franja', () => {
  db.prepare("INSERT INTO reservas (usuario_id, laboratorio_id, horario_id, fecha, tipo, estado) VALUES (4, 1, ?, ?, 'LABORATORIO', 'APROBADA')").run(h.id, lunes);
  rechaza(DOCENTE, datos, 409, 'reserva completa aprobada');
});

test('dos docentes pueden solicitar la misma franja (ambas quedan pendientes)', () => {
  solicitarLaboratorio(DOCENTE, datos);
  const r2 = solicitarLaboratorio(DOCENTE2, datos);
  assert.strictEqual(r2.estado, 'PENDIENTE');
});

test('el mismo docente no puede pedir dos veces la misma franja', () => {
  solicitarLaboratorio(DOCENTE, datos);
  rechaza(DOCENTE, datos, 409, 'Ya tienes una reserva');
});

test('misReservas devuelve solo las del usuario, la más reciente primero', () => {
  solicitarLaboratorio(DOCENTE, datos);
  solicitarLaboratorio(DOCENTE, { ...datos, fecha: futuro(1, 16) });
  solicitarLaboratorio(DOCENTE2, { ...datos, horario_id: franja(1, 1, 1).id });
  const lista = misReservas(DOCENTE);
  assert.strictEqual(lista.length, 2);
  assert.ok(lista[0].fecha > lista[1].fecha);
  assert.ok(lista.every((r) => r.usuario_id === 2));
});