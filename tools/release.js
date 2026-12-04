// Veröffentlicht die aktuelle Spiel-Datei als Update für alle installierten Apps.
// Aufruf: npm run release            (danach: git add release && git commit && git push)
// Ablauf: GAME_VER aus last-hair-standing.html lesen → muss höher sein als die letzte Veröffentlichung
//         → Datei nach release/ kopieren und release/version.json (Version, SHA-256, Grösse, Datum) schreiben.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const src = path.join(root, 'last-hair-standing.html');
const dir = path.join(root, 'release');
const buf = fs.readFileSync(src);
const m = /const GAME_VER='([\d.]+)'/.exec(buf.toString('utf8', 0, 200000));
if (!m) { console.error('❌ GAME_VER nicht gefunden in last-hair-standing.html'); process.exit(1); }
const ver = m[1];

const cmp = (a, b) => { const A = a.split('.').map(Number), B = b.split('.').map(Number);
  for (let i = 0; i < Math.max(A.length, B.length); i++) { const d = (A[i] || 0) - (B[i] || 0); if (d) return d; } return 0; };
let prev = null; try { prev = JSON.parse(fs.readFileSync(path.join(dir, 'version.json'), 'utf8')); } catch (e) {}
if (prev && cmp(ver, prev.version) <= 0 && !process.argv.includes('--force')) {
  console.error(`❌ GAME_VER ist ${ver}, veröffentlicht ist schon ${prev.version}. Erst GAME_VER erhöhen (z. B. ${prev.version.replace(/\d+$/, n => +n + 1)}).`);
  process.exit(1);
}

fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'last-hair-standing.html'), buf);
const info = { version: ver, sha256: crypto.createHash('sha256').update(buf).digest('hex'), size: buf.length, date: new Date().toISOString() };
fs.writeFileSync(path.join(dir, 'version.json'), JSON.stringify(info, null, 2) + '\n');
console.log(`✅ Update v${ver} vorbereitet (${(buf.length / 1024).toFixed(0)} KB) in release/`);
console.log('   Jetzt hochladen:  git add release  →  git commit -m "Release v' + ver + '"  →  git push');
