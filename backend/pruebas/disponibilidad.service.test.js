// Pruebas de la consulta de disponibilidad.
//   node --test pruebas/disponibilidad.service.test.js
// Usan una base APARTE (data/test.db), no tocan tu base de desarrollo.
process.env.DB_PATH = './data/test.db';

const { test, beforeEach } = require('node:test');
const assert = require('node:assert');

require('../src/db/init');
require('../src/db/seed');

const db = require('../src/db/connection');
const { consultar } = require('../src/services/disponibilidad.service');

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const futuro = (dia, extra = 8) => {
  const d = new Date();
  d.setDate(d.getDate() + extra);
  while ((d.getDay() || 7) !== dia) d.setDate(d.getDate() + 1);
  return iso(d);
};
const lunes = futuro(1);
const franjas = (lab, dia) => db.prepare('SELECT * FROM horarios WHERE laboratorio_id = ? AND dia_semana = ? ORDER BY hora_inicio').all(lab, dia);
const estados = (r) => r.franjas.map((f) => f.estado);

beforeEach(() => db.exec("DELETE FROM reservas; DELETE FROM bloqueos WHERE motivo = 'prueba'"));

test('un día con franjas las devuelve todas libres', () => {
  const r = consultar(1, lunes);
  assert.strictEqual(r.laboratorio.nombre, 'Laboratorio de Computación 1');
  assert.deepStrictEqual(estados(r), ['LIBRE', 'LIBRE', 'LIBRE', 'LIBRE']);
  assert.strictEqual(r.franjas[0].hora_inicio, '07:00');
  assert.strictEqual(r.franjas[0].capacidad, 5);
});

test('un sábado o domingo no tiene franjas', () => {
  assert.deepStrictEqual(consultar(1, futuro(6)).franjas, []);
  assert.deepStrictEqual(consultar(1, futuro(7)).franjas, []);
});

test('marca RESERVADA la franja con laboratorio completo aprobado, pero no la pendiente', () => {
  const [a, b] = franjas(1, 1);
  db.prepare("INSERT INTO reservas (usuario_id, laboratorio_id, horario_id, fecha, tipo, estado) VALUES (2, 1, ?, ?, 'LABORATORIO', 'APROBADA')").run(a.id, lunes);
  db.prepare("INSERT INTO reservas (usuario_id, laboratorio_id, horario_id, fecha, tipo, estado) VALUES (4, 1, ?, ?, 'LABORATORIO', 'PENDIENTE')").run(b.id, lunes);
  const r = consultar(1, lunes);
  assert.deepStrictEqual(estados(r), ['RESERVADA', 'LIBRE', 'LIBRE', 'LIBRE']);
  assert.match(r.franjas[0].detalle, /docente/);
});

test('marca BLOQUEADA la franja con un bloqueo y muestra el motivo', () => {
  db.prepare("INSERT INTO bloqueos (laboratorio_id, fecha, hora_inicio, hora_fin, tipo, motivo) VALUES (1, ?, '09:00', '11:00', 'CLASE_FIJA', 'prueba')").run(lunes);
  const r = consultar(1, lunes);
  assert.deepStrictEqual(estados(r), ['LIBRE', 'BLOQUEADA', 'LIBRE', 'LIBRE']);
  assert.match(r.franjas[1].detalle, /CLASE_FIJA/);
});

test('un feriado de todos los laboratorios bloquea el día completo', () => {
  db.prepare("INSERT INTO bloqueos (laboratorio_id, fecha, hora_inicio, hora_fin, tipo, motivo) VALUES (NULL, ?, '00:00', '23:59', 'FERIADO', 'prueba')").run(lunes);
  assert.deepStrictEqual(estados(consultar(2, lunes)), ['BLOQUEADA', 'BLOQUEADA', 'BLOQUEADA', 'BLOQUEADA']);
});

test('cuenta los puestos ocupados de estudiantes', () => {
  const [a] = franjas(1, 1);
  db.prepare("INSERT INTO reservas (usuario_id, laboratorio_id, horario_id, equipo_id, fecha, tipo, estado) VALUES (3, 1, ?, 1, ?, 'PUESTO', 'APROBADA')").run(a.id, lunes);
  db.prepare("INSERT INTO reservas (usuario_id, laboratorio_id, horario_id, equipo_id, fecha, tipo, estado) VALUES (5, 1, ?, 2, ?, 'PUESTO', 'CANCELADA')").run(a.id, lunes);
  const r = consultar(1, lunes);
  assert.strictEqual(r.franjas[0].puestos_ocupados, 1);
  assert.strictEqual(r.franjas[0].estado, 'LIBRE');
});

test('marca PASADA una fecha anterior y una franja de hoy que ya empezó', () => {
  const hoy = '2026-12-07';
  assert.ok(consultar(1, '2020-01-06').franjas.every((f) => f.estado === 'PASADA'));
  const r = consultar(1, hoy, { ahora: new Date(`${hoy}T10:00:00`) });
  assert.deepStrictEqual(estados(r), ['PASADA', 'PASADA', 'LIBRE', 'LIBRE']);
});

test('un laboratorio en mantenimiento no está disponible', () => {
  const r = consultar(3, lunes);
  assert.ok(r.franjas.every((f) => f.estado === 'NO_DISPONIBLE') || r.franjas.length === 0);
});

test('rechaza fecha inválida y laboratorio inexistente', () => {
  assert.throws(() => consultar(1, '07/12/2026'), (e) => e.status === 400);
  assert.throws(() => consultar(99, lunes), (e) => e.status === 404);
  assert.throws(() => consultar(1, undefined), (e) => e.status === 400);
});