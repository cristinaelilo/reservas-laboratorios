// Pruebas de las incidencias.
//   node --test pruebas/incidencias.service.test.js
// Usan una base APARTE (data/test.db), no tocan tu base de desarrollo.
process.env.DB_PATH = './data/test.db';

const { test, beforeEach } = require('node:test');
const assert = require('node:assert');

require('../src/db/init');
require('../src/db/seed');

const db = require('../src/db/connection');
const { reportar, misIncidencias, listar, actualizar } = require('../src/services/incidencias.service');
const { validarReserva } = require('../src/services/reservas.validaciones');

// Usuarios del seed: 1 admin, 2 docente, 3 estudiante, 5 estudiante2 | Equipos del lab 1: 1 a 4 operativos, 5 dañado
const ADMIN = { id: 1, rol: 'ADMIN' };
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
const franja = (lab, dia, n = 0) =>
  db.prepare('SELECT * FROM horarios WHERE laboratorio_id = ? AND dia_semana = ? ORDER BY hora_inicio').all(lab, dia)[n];

const rechaza = (fn, status, texto) => assert.throws(fn, (e) => e.status === status && e.message.includes(texto));

beforeEach(() => {
  db.exec("DELETE FROM incidencias; DELETE FROM reservas; UPDATE equipos SET estado = 'OPERATIVO' WHERE id <> 5");
});

test('reportar crea la incidencia ABIERTA con los datos del equipo y del usuario', () => {
  const i = reportar(EST1, { equipo_id: 1, descripcion: '  El monitor no enciende  ', prioridad: 'ALTA' });
  assert.strictEqual(i.estado, 'ABIERTA');
  assert.strictEqual(i.descripcion, 'El monitor no enciende');
  assert.strictEqual(i.prioridad, 'ALTA');
  assert.strictEqual(i.equipo_codigo, 'PC-L1-01');
  assert.strictEqual(i.laboratorio_nombre, 'Laboratorio de Computación 1');
  assert.strictEqual(i.usuario_nombre, 'Estudiante Demo');
});

test('la prioridad por defecto es MEDIA y un docente también puede reportar', () => {
  assert.strictEqual(reportar(DOCENTE, { equipo_id: 2, descripcion: 'Teclado roto' }).prioridad, 'MEDIA');
});

test('valida descripción, prioridad y equipo', () => {
  rechaza(() => reportar(EST1, { equipo_id: 1, descripcion: '   ' }), 400, 'descripción es obligatoria');
  rechaza(() => reportar(EST1, { equipo_id: 1, descripcion: 'x'.repeat(501) }), 400, 'no puede pasar');
  rechaza(() => reportar(EST1, { equipo_id: 1, descripcion: 'ok', prioridad: 'URGENTE' }), 400, 'prioridad');
  rechaza(() => reportar(EST1, { descripcion: 'ok' }), 400, 'elegir el equipo');
  rechaza(() => reportar(EST1, { equipo_id: 999, descripcion: 'ok' }), 404, 'Equipo no encontrado');
});

test('el administrador no reporta incidencias', () => {
  rechaza(() => reportar(ADMIN, { equipo_id: 1, descripcion: 'ok' }), 403, 'docentes y estudiantes');
});

test('no se puede repetir un reporte abierto del mismo equipo, pero sí otro usuario o después de resolverlo', () => {
  const primera = reportar(EST1, { equipo_id: 1, descripcion: 'Falla' });
  rechaza(() => reportar(EST1, { equipo_id: 1, descripcion: 'Falla otra vez' }), 409, 'sigue abierta');
  reportar(EST2, { equipo_id: 1, descripcion: 'Yo también lo vi' });
  actualizar(primera.id, { estado: 'RESUELTA' });
  reportar(EST1, { equipo_id: 1, descripcion: 'Volvió a fallar' });
});

test('misIncidencias devuelve solo las del usuario', () => {
  reportar(EST1, { equipo_id: 1, descripcion: 'a' });
  reportar(EST2, { equipo_id: 2, descripcion: 'b' });
  const mias = misIncidencias(EST1);
  assert.strictEqual(mias.length, 1);
  assert.strictEqual(mias[0].usuario_id, 3);
});

test('listar filtra por estado y ordena abiertas primero, luego por prioridad', () => {
  const a = reportar(EST1, { equipo_id: 1, descripcion: 'baja', prioridad: 'BAJA' });
  reportar(EST1, { equipo_id: 2, descripcion: 'alta', prioridad: 'ALTA' });
  const c = reportar(EST1, { equipo_id: 3, descripcion: 'media', prioridad: 'MEDIA' });
  actualizar(c.id, { estado: 'RESUELTA' });
  const todas = listar();
  assert.deepStrictEqual(todas.map((i) => i.descripcion), ['alta', 'baja', 'media']);
  assert.strictEqual(listar('RESUELTA').length, 1);
  assert.strictEqual(listar('ABIERTA').length, 2);
  rechaza(() => listar('CERRADA'), 400, 'estado');
  assert.ok(a);
});

test('el administrador actualiza estado y comentario', () => {
  const i = reportar(EST1, { equipo_id: 1, descripcion: 'x' });
  const r = actualizar(i.id, { estado: 'EN_REVISION', comentario_admin: '  Lo reviso mañana ' });
  assert.strictEqual(r.incidencia.estado, 'EN_REVISION');
  assert.strictEqual(r.incidencia.comentario_admin, 'Lo reviso mañana');
  assert.deepStrictEqual(r.reservas_canceladas, []);
  // actualizar solo el estado conserva el comentario
  assert.strictEqual(actualizar(i.id, { estado: 'RESUELTA' }).incidencia.comentario_admin, 'Lo reviso mañana');
});

test('valida la actualización', () => {
  const i = reportar(EST1, { equipo_id: 1, descripcion: 'x' });
  rechaza(() => actualizar(i.id, {}), 400, 'nada que actualizar');
  rechaza(() => actualizar(i.id, { estado: 'CERRADA' }), 400, 'estado debe ser');
  rechaza(() => actualizar(i.id, { estado_equipo: 'ROTO' }), 400, 'estado del equipo');
  rechaza(() => actualizar(999, { estado: 'RESUELTA' }), 404, 'no encontrada');
});

test('marcar el equipo DANADO lo deja sin poder reservarse y cancela reservas futuras', () => {
  const lunes = futuro(1);
  const h = franja(1, 1, 0);
  const insertar = (usuario, estado, fecha) =>
    db.prepare("INSERT INTO reservas (usuario_id, laboratorio_id, horario_id, equipo_id, fecha, tipo, estado) VALUES (?, 1, ?, 1, ?, 'PUESTO', ?)").run(usuario, h.id, fecha, estado).lastInsertRowid;
  const futura = insertar(3, 'APROBADA', lunes);
  const pendiente = insertar(5, 'PENDIENTE', futuro(1, 15));
  const pasada = insertar(3, 'APROBADA', '2020-01-06');
  const yaCancelada = insertar(5, 'CANCELADA', lunes);

  const i = reportar(EST1, { equipo_id: 1, descripcion: 'Se apaga solo', prioridad: 'ALTA' });
  const r = actualizar(i.id, { estado: 'EN_REVISION', estado_equipo: 'DANADO' });

  assert.strictEqual(r.incidencia.equipo_estado, 'DANADO');
  assert.deepStrictEqual(r.reservas_canceladas.map((x) => x.id).sort(), [futura, pendiente].sort());
  const estado = (id) => db.prepare('SELECT estado FROM reservas WHERE id = ?').get(id).estado;
  assert.strictEqual(estado(futura), 'CANCELADA');
  assert.strictEqual(estado(pendiente), 'CANCELADA');
  assert.strictEqual(estado(pasada), 'APROBADA');
  assert.strictEqual(estado(yaCancelada), 'CANCELADA');

  // y ya no se puede reservar
  rechaza(() => validarReserva({ usuario_id: 3, rol: 'ESTUDIANTE', laboratorio_id: 1, horario_id: h.id, fecha: futuro(1, 22), tipo: 'PUESTO', equipo_id: 1 }), 409, 'no está operativo');
});

test('al volver el equipo a OPERATIVO se puede reservar otra vez y no se cancela nada', () => {
  const i = reportar(EST1, { equipo_id: 1, descripcion: 'x' });
  actualizar(i.id, { estado_equipo: 'EN_REPARACION' });
  const r = actualizar(i.id, { estado: 'RESUELTA', estado_equipo: 'OPERATIVO' });
  assert.strictEqual(r.incidencia.equipo_estado, 'OPERATIVO');
  assert.deepStrictEqual(r.reservas_canceladas, []);
  validarReserva({ usuario_id: 3, rol: 'ESTUDIANTE', laboratorio_id: 1, horario_id: franja(1, 1, 0).id, fecha: futuro(1), tipo: 'PUESTO', equipo_id: 1 });
});
