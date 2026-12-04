// Zeichnet das App-Icon (Harrys Kopf mit roter eckiger Brille) per Canvas und speichert es als assets/icon.png (512×512).
// Aufruf: npm run icon
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const DRAW = `(() => {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  // Hintergrund: Navy mit Honiggold-Rand
  const bg = g.createRadialGradient(S/2, S*0.42, 40, S/2, S/2, S*0.7);
  bg.addColorStop(0, '#1d3354'); bg.addColorStop(1, '#0b1220');
  rr(8, 8, S-16, S-16, 96); g.fillStyle = bg; g.fill();
  g.lineWidth = 14; g.strokeStyle = '#e8c27a'; g.stroke();
  const O = '#141a26'; g.lineJoin = 'round'; g.lineCap = 'round';
  // fliegende Haare
  g.strokeStyle = '#6b3e1f'; g.lineWidth = 9;
  for (const [x, y, a] of [[96,120,-0.6],[420,104,0.7],[440,210,1.2],[70,220,-1.1]]) {
    g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(14, 0, 0, 26); g.stroke(); g.restore(); }
  // Hals + Schultern
  g.fillStyle = '#7cc4bf'; g.strokeStyle = O; g.lineWidth = 10;
  g.beginPath(); g.moveTo(120, 500); g.quadraticCurveTo(130, 400, 256, 392); g.quadraticCurveTo(382, 400, 392, 500); g.closePath(); g.fill(); g.stroke();
  // Ohren
  g.fillStyle = '#f2c39b';
  for (const x of [128, 384]) { g.beginPath(); g.ellipse(x, 268, 26, 36, 0, 0, Math.PI*2); g.fill(); g.stroke(); }
  // Kopf
  g.beginPath(); g.ellipse(256, 262, 128, 148, 0, 0, Math.PI*2); g.fill(); g.stroke();
  // Haare (wilde Spitzen)
  g.fillStyle = '#8a5129';
  g.beginPath(); g.moveTo(130, 228);
  const tips = [[118,150],[160,170],[170,86],[214,140],[250,62],[284,134],[336,80],[338,152],[398,124],[382,228]];
  let px = 130, py = 228;
  for (const [x, y] of tips) { g.quadraticCurveTo((px+x)/2 + (y<150?-8:8), (py+y)/2, x, y); px = x; py = y; }
  g.quadraticCurveTo(330, 190, 256, 196); g.quadraticCurveTo(180, 192, 130, 228); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,220,170,.35)'; g.lineWidth = 7;
  g.beginPath(); g.moveTo(200, 150); g.quadraticCurveTo(220, 130, 246, 104); g.stroke();
  // Brille: rot, eckig
  g.strokeStyle = O; g.lineWidth = 10;
  for (const x of [156, 270]) { rr(x, 230, 86, 62, 10); g.fillStyle = '#d8eef5'; g.fill(); g.lineWidth = 22; g.strokeStyle = O; g.stroke(); g.lineWidth = 13; g.strokeStyle = '#e0362c'; g.stroke(); }
  g.lineWidth = 12; g.strokeStyle = '#e0362c'; g.beginPath(); g.moveTo(242, 254); g.quadraticCurveTo(256, 244, 270, 254); g.stroke();
  // Augen
  g.fillStyle = O; for (const x of [204, 312]) { g.beginPath(); g.arc(x, 264, 11, 0, Math.PI*2); g.fill(); }
  g.fillStyle = '#fff'; for (const x of [208, 316]) { g.beginPath(); g.arc(x, 260, 4, 0, Math.PI*2); g.fill(); }
  // Augenbrauen (entschlossen)
  g.strokeStyle = '#5a3418'; g.lineWidth = 11;
  g.beginPath(); g.moveTo(170, 214); g.lineTo(234, 222); g.stroke(); g.beginPath(); g.moveTo(342, 214); g.lineTo(278, 222); g.stroke();
  // Nase + Grinsen
  g.strokeStyle = O; g.lineWidth = 8;
  g.beginPath(); g.moveTo(258, 296); g.quadraticCurveTo(272, 318, 252, 322); g.stroke();
  g.fillStyle = '#5c1d1d'; g.lineWidth = 9;
  g.beginPath(); g.moveTo(198, 344); g.quadraticCurveTo(256, 400, 316, 340); g.quadraticCurveTo(256, 360, 198, 344); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(214, 348); g.quadraticCurveTo(256, 362, 300, 346); g.lineTo(296, 356); g.quadraticCurveTo(256, 366, 218, 356); g.closePath(); g.fill();
  return c.toDataURL('image/png');
})()`;

app.whenReady().then(async () => {
  const w = new BrowserWindow({ show: false, webPreferences: { offscreen: true } });
  await w.loadURL('data:text/html,<html><body></body></html>');
  const url = await w.webContents.executeJavaScript(DRAW);
  const out = path.join(__dirname, '..', 'assets', 'icon.png');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  console.log('Icon gespeichert:', out);
  app.quit();
});
