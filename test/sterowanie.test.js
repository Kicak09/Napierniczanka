// Pakiet z telefonu zamienia się w te same ruchy, także gdy po drodze zginie kilka pakietów.
import { test } from 'node:test';
import assert from 'node:assert/strict';
globalThis.addEventListener ??= () => { };
const { newInput, packet, toSim } = await import('../public/js/host/input.js');
const pk = (x, y, bits, c) => new Uint8Array([7, 1, 127 + x * 120, 127 + y * 120, bits, c[0] | c[1] << 4, c[2] | c[3] << 4, c[4] | (c[5] || 0) << 4]);
test('gałka, przytrzymanie i pojedyncze naciśnięcia', () => { const i = newInput(); packet(i, pk(0, 0, 0, [0, 0, 0, 0, 0])); toSim(i); packet(i, pk(1, -1, 1, [1, 0, 0, 0, 0])); let s = toSim(i); assert.ok(s.x > .95 && s.y < -.95); assert.ok(s.jump && s.pj); s = toSim(i); assert.ok(s.jump && !s.pj); });
test('zgubiony pakiet nie gubi ciosu, a licznik przewija się po 15', () => { const i = newInput(); packet(i, pk(0, 0, 0, [0, 15, 0, 0, 0])); toSim(i); packet(i, pk(0, 0, 0, [0, 0, 0, 0, 0])); assert.ok(toSim(i).pa); assert.ok(!toSim(i).pa); packet(i, pk(0, 0, 0, [0, 1, 0, 1, 1])); const s = toSim(i); assert.ok(s.pa && s.pd && s.pu); });
test('szósty przycisk, SUPER, ma własny licznik i nie miesza się z RZUTEM', () => { const i = newInput(); packet(i, pk(0, 0, 0, [0, 0, 0, 0, 0, 0])); toSim(i); packet(i, pk(0, 0, 32, [0, 0, 0, 0, 0, 1])); let s = toSim(i); assert.ok(s.pp && !s.pu); assert.ok(!toSim(i).pp); packet(i, pk(0, 0, 16, [0, 0, 0, 0, 1, 1])); s = toSim(i); assert.ok(s.pu && !s.pp); });
