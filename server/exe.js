// Start wersji jednoplikowej: cała gra siedzi w środku programu, nic nie trzeba instalować.
import sea from 'node:sea';
import { main, usePack } from './server.js';
const files = JSON.parse(sea.getAsset('gra', 'utf8'));
for (const k in files) files[k] = Buffer.from(files[k], 'base64');
usePack(files);
process.title = 'Napierniczanka';
// Błąd ma zostać na ekranie, a nie mignąć razem z oknem.
const hold = () => { console.log('\n  Naciśnij Enter, aby zamknąć.'); process.stdin.resume(); process.stdin.once('data', () => process.exit(1)); };
process.on('uncaughtException', e => { console.error('\n  Coś poszło nie tak:', e.message); hold(); });
main(hold);
