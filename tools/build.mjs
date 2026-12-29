// Buduje jeden plik z całą grą w środku. Użycie: node tools/build.mjs [win|linux]
// Wynik: dist/Napierniczanka.exe albo dist/napierniczanka-linux.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), dist = path.join(root, 'dist'), win = (process.argv[2] || (process.platform === 'win32' ? 'win' : 'linux')) === 'win';
process.chdir(root); fs.mkdirSync(dist, { recursive: true });
const npx = c => execSync('npx --yes ' + c, { stdio: 'inherit' });

const pack = {}; (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? walk(p) : pack['/' + path.relative('public', p).split(path.sep).join('/')] = fs.readFileSync(p).toString('base64'); } })('public');
fs.writeFileSync('dist/gra.json', JSON.stringify(pack));
npx('esbuild@0.25.0 server/exe.js --bundle --platform=node --format=cjs --outfile=dist/gra.cjs --log-level=error --define:import.meta.url=undefined');
fs.writeFileSync('dist/sea.json', JSON.stringify({ main: 'dist/gra.cjs', output: 'dist/gra.blob', disableExperimentalSEAWarning: true, assets: { gra: 'dist/gra.json' } }));
execFileSync(process.execPath, ['--experimental-sea-config', 'dist/sea.json'], { stdio: 'inherit' });

const out = win ? 'dist/Napierniczanka.exe' : 'dist/napierniczanka-linux'; let bin;
if (win === (process.platform === 'win32')) bin = fs.readFileSync(process.execPath);
else { const r = await fetch(`https://nodejs.org/dist/${process.version}/win-x64/node.exe`); if (!r.ok) throw new Error('Nie pobrałem node.exe: ' + r.status); bin = Buffer.from(await r.arrayBuffer()); }
if (win) { // Zdejmujemy podpis Node.js, bo po dołożeniu gry i tak byłby nieważny.
  const pe = bin.readUInt32LE(0x3c), dir = pe + 24 + 112 + 4 * 8, at = bin.readUInt32LE(dir), n = bin.readUInt32LE(dir + 4); if (at) { bin.fill(0, dir, dir + 8); if (at + n >= bin.length - 8) bin = bin.subarray(0, at); }
}
fs.writeFileSync(out, bin, { mode: 0o755 });
if (win && process.platform === 'win32') { // ikona i nazwa programu
  execSync('npm pack rcedit@4.0.1 --silent --pack-destination dist'); execSync('tar -xf rcedit-4.0.1.tgz', { cwd: dist });
  execFileSync('dist/package/bin/rcedit-x64.exe', [out, '--set-icon', 'tools/ikona.ico', '--set-version-string', 'ProductName', 'Napierniczanka', '--set-version-string', 'FileDescription', 'Napierniczanka', '--set-version-string', 'OriginalFilename', 'Napierniczanka.exe'], { stdio: 'inherit' });
  fs.rmSync('dist/package', { recursive: true }); fs.rmSync('dist/rcedit-4.0.1.tgz');
}
npx(`postject@1.0.0-alpha.6 ${out} NODE_SEA_BLOB dist/gra.blob --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2`);
for (const f of ['gra.json', 'gra.cjs', 'gra.blob', 'sea.json']) fs.rmSync('dist/' + f);
console.log(out, Math.round(fs.statSync(out).size / 1048576) + ' MB');
