import assert from 'node:assert/strict';
import { World, noInput } from '../public/js/sim/world.js';
import { MAP_IDS } from '../public/js/data/maps.js';
import { WEAPON_IDS, GEAR_IDS } from '../public/js/data/weapons.js';
import { MODES, MODE_IDS } from '../public/js/data/modes.js';
export const team = n => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: 'B' + i, bot: 2 + i % 2, weapon: WEAPON_IDS[i % WEAPON_IDS.length], gear: GEAR_IDS[i % GEAR_IDS.length] }));
export function run(cfg, max = 60 * 60 * 8) {
  const w = new World(cfg), none = new Map();
  while (!w.over && w.t < max) { w.step(none); w.events.length = 0; if (w.t % 15 === 0) for (const f of w.fighters) for (const k of ['x', 'y', 'vx', 'vy', 'cd']) assert.ok(Number.isFinite(f[k]), `${cfg.map}/${cfg.mode} ${f.own}.${k}=${f[k]} t=${w.t}`); }
  return w;
}
export { World, noInput, MAP_IDS, WEAPON_IDS, GEAR_IDS, MODES, MODE_IDS, assert };
