// Canvas painter for the vale: ground, river, roads, landmarks, flora, people, vehicles.
import { WORLD, RIVER, LAKE, ROADS, HOUSES, CYPRESSES, PINES, FLOWERS, ROCKS, LANDMARKS, SEEDS, NPCS } from './world-data.js';
import { BEACONS } from './quests.js';

const line = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
const shadow = (c, x, y, rx, ry) => { c.fillStyle = 'rgba(20,40,25,.25)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };

export function drawWorld(c, cam, t, state) {
  // meadow with mown patches
  c.fillStyle = '#79a85b'; c.fillRect(cam.x - 60, cam.y - 60, cam.w + 120, cam.h + 120);
  for (let i = 0; i < 26; i++) {
    const x = ((i * 733) % WORLD.w), y = ((i * 1049) % WORLD.h);
    c.fillStyle = i % 2 ? 'rgba(255,240,170,.10)' : 'rgba(40,90,45,.12)';
    c.beginPath(); c.ellipse(x, y, 340, 190, i, 0, 7); c.fill();
  }
  // wheat field by the mill, village green
  c.fillStyle = '#d9b45c'; c.fillRect(330, 430, 520, 330);
  c.strokeStyle = 'rgba(150,110,40,.5)'; c.lineWidth = 3;
  for (let x = 350; x < 850; x += 26) { c.beginPath(); c.moveTo(x, 440); c.lineTo(x + 14, 750); c.stroke(); }
  c.fillStyle = '#8fbc67'; c.beginPath(); c.ellipse(930, 1500, 330, 250, 0, 0, 7); c.fill();
  // lake + river
  const water = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; line(c, pts); c.stroke(); };
  c.fillStyle = '#3f8fae'; c.beginPath(); c.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, 7); c.fill();
  c.fillStyle = '#57a8c4'; c.beginPath(); c.ellipse(LAKE.x - 40, LAKE.y - 30, LAKE.rx - 60, LAKE.ry - 45, 0, 0, 7); c.fill();
  water(RIVER, 168, '#357d9c'); water(RIVER, 140, '#4699b8'); water(RIVER, 60, 'rgba(140,210,230,.55)');
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4;
  for (let i = 0; i < 40; i++) {
    const p = RIVER[i % (RIVER.length - 1)], q = RIVER[(i % (RIVER.length - 1)) + 1];
    const f = ((i * 37) % 100) / 100, x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f;
    c.beginPath(); c.moveTo(x - 26, y + Math.sin(t * 2 + i) * 4); c.lineTo(x + 26, y + Math.sin(t * 2 + i) * 4); c.stroke();
  }
  // roads
  for (const r of ROADS) { c.strokeStyle = '#c9a86a'; c.lineWidth = 44; c.lineCap = c.lineJoin = 'round'; line(c, r); c.stroke(); }
  for (const r of ROADS) { c.strokeStyle = '#dcbf87'; c.lineWidth = 34; line(c, r); c.stroke(); }
  for (const r of ROADS) { c.strokeStyle = 'rgba(120,90,50,.55)'; c.lineWidth = 3; c.setLineDash([16, 22]); line(c, r); c.stroke(); c.setLineDash([]); }
  // bridge over the river
  c.save(); c.translate(1750, 1330); c.rotate(-0.06);
  c.fillStyle = '#8a5a34'; c.fillRect(-150, -34, 300, 68);
  c.fillStyle = '#a06a3e'; for (let x = -150; x < 150; x += 30) c.fillRect(x, -34, 24, 68);
  c.fillStyle = '#6e4525'; c.fillRect(-150, -42, 300, 10); c.fillRect(-150, 32, 300, 10);
  for (let x = -140; x <= 140; x += 40) { c.fillRect(x, -52, 8, 22); c.fillRect(x, 30, 8, 22); }
  c.restore();
  // dock planks
  c.fillStyle = '#8a5a34'; c.fillRect(1560, 1728, 150, 26); c.fillRect(1560, 1796, 150, 26);
  // flowers, rocks
  for (const f of FLOWERS) { c.fillStyle = ['#f2d16b', '#e88ca0', '#ffffff', '#c99be0'][Math.floor(f.r * 4)]; c.beginPath(); c.arc(f.x, f.y, 4.5, 0, 7); c.fill(); }
  for (const r of ROCKS) { shadow(c, r.x, r.y + 8, 26 * r.s, 9 * r.s); c.fillStyle = '#8d9299'; c.beginPath(); c.ellipse(r.x, r.y, 24 * r.s, 17 * r.s, r.r, 0, 7); c.fill(); c.fillStyle = '#aab0b6'; c.beginPath(); c.ellipse(r.x - 6, r.y - 6, 13 * r.s, 8 * r.s, r.r, 0, 7); c.fill(); }
  // houses + market stalls
  for (const [x, y, roof] of HOUSES) drawHouse(c, x, y, roof, t);
  for (let i = 0; i < 5; i++) {
    const x = 1080 + i * 62, y = 1246 + (i % 2) * 66;
    shadow(c, x, y + 22, 34, 10); c.fillStyle = '#7a5230'; c.fillRect(x - 26, y - 6, 52, 30);
    c.fillStyle = ['#c94f43', '#e0a83c', '#3f7f8c', '#7a4a8c', '#4c8a4f'][i];
    c.beginPath(); c.moveTo(x - 34, y - 6); c.lineTo(x, y - 40); c.lineTo(x + 34, y - 6); c.closePath(); c.fill();
    c.fillStyle = '#f2d16b'; c.beginPath(); c.arc(x - 12, y + 6, 6, 0, 7); c.arc(x + 4, y + 8, 6, 0, 7); c.arc(x + 16, y + 4, 6, 0, 7); c.fill();
  }
  drawWindmill(c, 620, 620, t); drawLighthouse(c, 3050, 520, t); drawShrine(c, 2900, 2050, t, state);
  drawFalls(c, 3250, 1400, t);
  // beacons
  for (const b of BEACONS) {
    shadow(c, b.x, b.y + 16, 30, 10);
    c.fillStyle = '#6e4525'; c.fillRect(b.x - 6, b.y - 46, 12, 62);
    c.fillStyle = '#3c3c44'; c.beginPath(); c.moveTo(b.x - 26, b.y - 46); c.lineTo(b.x + 26, b.y - 46); c.lineTo(b.x + 14, b.y - 24); c.lineTo(b.x - 14, b.y - 24); c.closePath(); c.fill();
    if (b.lit) {
      const fl = 1 + Math.sin(t * 9 + b.x) * 0.16;
      const g = c.createRadialGradient(b.x, b.y - 62, 4, b.x, b.y - 62, 120);
      g.addColorStop(0, 'rgba(255,190,80,.85)'); g.addColorStop(1, 'rgba(255,140,40,0)');
      c.fillStyle = g; c.beginPath(); c.arc(b.x, b.y - 62, 120, 0, 7); c.fill();
      c.fillStyle = '#ffb347'; c.beginPath(); c.ellipse(b.x, b.y - 62, 17 * fl, 30 * fl, 0, 0, 7); c.fill();
      c.fillStyle = '#fff0b3'; c.beginPath(); c.ellipse(b.x, b.y - 58, 8, 17 * fl, 0, 0, 7); c.fill();
    }
  }
  // ember seeds
  for (const s of SEEDS) if (!s.taken) {
    const bob = Math.sin(t * 3 + s.id * 2) * 5;
    const g = c.createRadialGradient(s.x, s.y + bob, 2, s.x, s.y + bob, 44);
    g.addColorStop(0, 'rgba(255,200,90,.9)'); g.addColorStop(1, 'rgba(255,160,60,0)');
    c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y + bob, 44, 0, 7); c.fill();
    c.fillStyle = '#ffcf5e'; c.save(); c.translate(s.x, s.y + bob); c.rotate(Math.PI / 4); c.fillRect(-9, -9, 18, 18); c.restore();
    c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(s.x, s.y + bob, 4, 0, 7); c.fill();
  }
  // trees sorted by y for overlap
  const trees = [...CYPRESSES.map((o) => ({ ...o, cy: 1 })), ...PINES.map((o) => ({ ...o, cy: 0 }))].sort((a, b) => a.y - b.y);
  for (const tr of trees) tr.cy ? drawCypress(c, tr) : drawPine(c, tr);
  // landmark nameplates
  c.textAlign = 'center';
  for (const l of LANDMARKS) {
    c.font = 'bold 25px Georgia'; const w = c.measureText(l.name).width + 34;
    c.fillStyle = 'rgba(24,42,30,.78)'; roundRect(c, l.x - w / 2, l.y - 118, w, 36, 18); c.fill();
    c.strokeStyle = 'rgba(242,209,107,.8)'; c.lineWidth = 2; roundRect(c, l.x - w / 2, l.y - 118, w, 36, 18); c.stroke();
    c.fillStyle = '#f7ead0'; c.fillText(`${l.icon} ${l.name}`, l.x, l.y - 92);
  }
  for (const n of NPCS) drawPerson(c, n.x, n.y, n.color, t, n.name, false);
}

export function roundRect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function drawHouse(c, x, y, roof, t) {
  shadow(c, x, y + 44, 62, 16);
  c.fillStyle = '#f3e5c8'; c.fillRect(x - 48, y - 24, 96, 68);
  c.fillStyle = roof; c.beginPath(); c.moveTo(x - 60, y - 22); c.lineTo(x, y - 76); c.lineTo(x + 60, y - 22); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(x, y - 76); c.lineTo(x + 60, y - 22); c.lineTo(x, y - 22); c.closePath(); c.fill();
  c.fillStyle = '#6e4525'; c.fillRect(x - 13, y + 4, 26, 40);
  c.fillStyle = '#ffd977'; c.fillRect(x - 38, y - 8, 20, 20); c.fillRect(x + 18, y - 8, 20, 20);
  c.strokeStyle = '#6e4525'; c.lineWidth = 3; c.strokeRect(x - 38, y - 8, 20, 20); c.strokeRect(x + 18, y - 8, 20, 20);
  // hanging lantern, swaying
  const lx = x + 34 + Math.sin(t * 2 + x) * 3;
  c.strokeStyle = '#444'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 34, y - 30); c.lineTo(lx, y - 14); c.stroke();
  c.fillStyle = '#ff9d45'; c.beginPath(); c.ellipse(lx, y - 4, 9, 12, 0, 0, 7); c.fill();
  c.fillStyle = '#ffe6a8'; c.beginPath(); c.ellipse(lx, y - 4, 4, 7, 0, 0, 7); c.fill();
}
function drawCypress(c, tr) {
  const { x, y, s, r } = tr, ember = r > 0.55;
  shadow(c, x + 14 * s, y + 6, 34 * s, 11 * s);
  c.fillStyle = '#5d4028'; c.fillRect(x - 5 * s, y - 26 * s, 10 * s, 30 * s);
  const cols = ember ? ['#a34a2e', '#c05a30', '#d9763c', '#e89a4a'] : ['#2f5d3a', '#3c7347', '#4c8a52', '#63a35f'];
  for (let i = 0; i < 4; i++) {
    c.fillStyle = cols[i];
    c.beginPath(); c.ellipse(x + (i % 2 ? 8 : -8) * s, y - (34 + i * 30) * s, (40 - i * 7) * s, (34 - i * 4) * s, 0, 0, 7); c.fill();
  }
}
function drawPine(c, tr) {
  const { x, y, s } = tr;
  shadow(c, x + 12 * s, y + 6, 30 * s, 10 * s);
  c.fillStyle = '#5d4028'; c.fillRect(x - 5 * s, y - 20 * s, 10 * s, 24 * s);
  for (let i = 0; i < 3; i++) {
    c.fillStyle = ['#274d33', '#31603f', '#3d7449'][i];
    const w = (44 - i * 12) * s, top = y - (118 - i * 34) * s;
    c.beginPath(); c.moveTo(x - w, top + 52 * s); c.lineTo(x, top); c.lineTo(x + w, top + 52 * s); c.closePath(); c.fill();
  }
}
function drawWindmill(c, x, y, t) {
  shadow(c, x, y + 66, 70, 18);
  c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(x - 46, y + 66); c.lineTo(x - 28, y - 90); c.lineTo(x + 28, y - 90); c.lineTo(x + 46, y + 66); c.closePath(); c.fill();
  c.fillStyle = '#b5533c'; c.beginPath(); c.moveTo(x - 40, y - 88); c.lineTo(x, y - 138); c.lineTo(x + 40, y - 88); c.closePath(); c.fill();
  c.fillStyle = '#6e4525'; c.fillRect(x - 14, y + 22, 28, 44);
  c.save(); c.translate(x, y - 78); c.rotate(t * 0.45);
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2); c.fillStyle = '#f7ead0'; c.fillRect(-7, -128, 30, 118);
    c.strokeStyle = '#8a5a34'; c.lineWidth = 4; c.strokeRect(-7, -128, 30, 118);
  }
  c.restore();
  c.fillStyle = '#6e4525'; c.beginPath(); c.arc(x, y - 78, 12, 0, 7); c.fill();
}
function drawLighthouse(c, x, y, t) {
  shadow(c, x, y + 78, 66, 17);
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#c94f43' : '#f7ead0';
    const w0 = 52 - i * 6, w1 = 46 - i * 6, y0 = y + 78 - i * 44;
    c.beginPath(); c.moveTo(x - w0, y0); c.lineTo(x - w1, y0 - 44); c.lineTo(x + w1, y0 - 44); c.lineTo(x + w0, y0); c.closePath(); c.fill();
  }
  c.fillStyle = '#33404f'; c.fillRect(x - 30, y - 176, 60, 38);
  const g = c.createRadialGradient(x, y - 157, 4, x, y - 157, 90);
  g.addColorStop(0, 'rgba(255,230,150,.95)'); g.addColorStop(1, 'rgba(255,210,100,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y - 157, 90, 0, 7); c.fill();
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(x, y - 157, 15, 0, 7); c.fill();
  c.fillStyle = '#c94f43'; c.beginPath(); c.moveTo(x - 40, y - 176); c.lineTo(x, y - 216); c.lineTo(x + 40, y - 176); c.closePath(); c.fill();
  // rotating beam
  c.save(); c.translate(x, y - 157); c.rotate(Math.sin(t * 0.5) * 0.9 + 2.6);
  c.fillStyle = 'rgba(255,236,170,.20)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(560, -70); c.lineTo(560, 70); c.closePath(); c.fill(); c.restore();
}
function drawShrine(c, x, y, t, state) {
  shadow(c, x, y + 60, 110, 22);
  c.fillStyle = '#cfc4ae'; for (let i = 0; i < 4; i++) c.fillRect(x - 90 + i * 14, y + 44 - i * 16, 180 - i * 28, 16);
  // vermilion gate
  c.fillStyle = '#b53a2e';
  c.fillRect(x - 86, y - 120, 20, 170); c.fillRect(x + 66, y - 120, 20, 170);
  c.beginPath(); c.moveTo(x - 128, y - 138); c.quadraticCurveTo(x, y - 112, x + 128, y - 138); c.lineTo(x + 128, y - 116); c.quadraticCurveTo(x, y - 92, x - 128, y - 116); c.closePath(); c.fill();
  c.fillRect(x - 96, y - 88, 192, 14);
  // bell
  const swing = state.bellRung ? Math.sin(t * 4) * 0.35 : Math.sin(t * 0.8) * 0.05;
  c.save(); c.translate(x, y - 74); c.rotate(swing);
  c.fillStyle = '#c9932b'; c.beginPath(); c.moveTo(-30, 52); c.quadraticCurveTo(-34, 4, 0, -6); c.quadraticCurveTo(34, 4, 30, 52); c.closePath(); c.fill();
  c.fillStyle = '#e5b84f'; c.fillRect(-34, 46, 68, 10); c.restore();
  for (const s of [-1, 1]) { // stone lanterns
    c.fillStyle = '#9aa0a4'; c.fillRect(x + s * 120 - 8, y - 34, 16, 74);
    c.fillStyle = '#ffd977'; c.fillRect(x + s * 120 - 14, y - 58, 28, 26);
    c.fillStyle = '#7c8287'; c.beginPath(); c.moveTo(x + s * 120 - 22, y - 58); c.lineTo(x + s * 120, y - 80); c.lineTo(x + s * 120 + 22, y - 58); c.closePath(); c.fill();
  }
}
function drawFalls(c, x, y, t) {
  c.fillStyle = '#7c8287'; c.beginPath(); c.ellipse(x, y - 60, 120, 130, 0, 0, 7); c.fill();
  c.fillStyle = '#969da2'; c.beginPath(); c.ellipse(x - 30, y - 90, 80, 90, 0, 0, 7); c.fill();
  c.fillStyle = '#bfe6f2'; c.fillRect(x - 34, y - 150, 68, 210);
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5;
  for (let i = 0; i < 5; i++) {
    const fx = x - 26 + i * 13, off = ((t * 260 + i * 47) % 200);
    c.beginPath(); c.moveTo(fx, y - 150 + off); c.lineTo(fx, y - 108 + off); c.stroke();
  }
  c.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(x - 48 + i * 16, y + 66 + Math.sin(t * 5 + i) * 5, 15, 0, 7); c.fill(); }
  c.fillStyle = '#4699b8'; c.beginPath(); c.ellipse(x, y + 96, 130, 42, 0, 0, 7); c.fill();
}

export function drawPerson(c, x, y, color, t, name, isPlayer, moving = false, dir = 1) {
  const bob = moving ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2 + x) * 1.6;
  shadow(c, x, y + 26, 22, 8);
  c.fillStyle = '#3c3c44'; // legs
  const step = moving ? Math.sin(t * 11) * 9 : 0;
  c.fillRect(x - 11 + step * 0.6, y + 8 - bob * 0.3, 9, 20); c.fillRect(x + 3 - step * 0.6, y + 8 - bob * 0.3, 9, 20);
  c.fillStyle = color; roundRect(c, x - 17, y - 30 - bob, 34, 42, 12); c.fill(); // coat
  c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x - 17, y - 6 - bob, 34, 6); // belt
  c.fillStyle = '#f2c79b'; c.beginPath(); c.arc(x, y - 44 - bob, 15, 0, 7); c.fill(); // head
  c.fillStyle = isPlayer ? '#c94f43' : '#5d4028'; // hat / hair
  c.beginPath(); c.ellipse(x, y - 54 - bob, 21, 8, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(x, y - 56 - bob, 13, Math.PI, 0); c.fill();
  if (isPlayer) { // scarf + lantern in hand
    c.fillStyle = '#f2d16b'; c.fillRect(x - 13, y - 34 - bob, 26, 9);
    const lx = x + 26 * dir, ly = y - 6 - bob + Math.sin(t * 3) * 3;
    const g = c.createRadialGradient(lx, ly, 2, lx, ly, 66);
    g.addColorStop(0, 'rgba(255,190,90,.75)'); g.addColorStop(1, 'rgba(255,160,60,0)');
    c.fillStyle = g; c.beginPath(); c.arc(lx, ly, 66, 0, 7); c.fill();
    c.fillStyle = '#ff9d45'; c.beginPath(); c.ellipse(lx, ly, 10, 14, 0, 0, 7); c.fill();
    c.fillStyle = '#fff0b3'; c.beginPath(); c.ellipse(lx, ly, 5, 8, 0, 0, 7); c.fill();
  }
  if (name) {
    c.font = 'bold 19px Georgia'; c.textAlign = 'center';
    const w = c.measureText(name).width + 22;
    c.fillStyle = 'rgba(24,42,30,.72)'; roundRect(c, x - w / 2, y - 98 - bob, w, 28, 14); c.fill();
    c.fillStyle = '#f7ead0'; c.fillText(name, x, y - 78 - bob);
  }
}

export function drawBoat(c, x, y, t, angle = 0) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(-70, 0, 46 + Math.sin(t * 3) * 8, 20, 0, 0, 7); c.stroke();
  shadow(c, 0, 18, 78, 20);
  c.fillStyle = '#8a5a34'; c.beginPath(); c.moveTo(-84, 0); c.quadraticCurveTo(-40, 34, 30, 30); c.quadraticCurveTo(84, 22, 96, -6); c.quadraticCurveTo(40, -26, -30, -24); c.quadraticCurveTo(-72, -20, -84, 0); c.closePath(); c.fill();
  c.fillStyle = '#a9763f'; c.beginPath(); c.ellipse(0, -2, 66, 20, 0, 0, 7); c.fill();
  c.fillStyle = '#c94f43'; c.fillRect(-46, -34, 8, 40); // mast + sail
  c.fillStyle = '#f7ead0'; c.beginPath(); c.moveTo(-38, -88); c.lineTo(-38, -8); c.lineTo(34, -8); c.closePath(); c.fill();
  c.strokeStyle = '#c9a86a'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#ff9d45'; c.beginPath(); c.ellipse(74, -26, 9, 12, 0, 0, 7); c.fill(); // bow lantern
  c.restore();
}
export function drawCart(c, x, y, t, angle = 0) {
  c.save(); c.translate(x, y); c.rotate(angle);
  shadow(c, 0, 30, 86, 18);
  c.fillStyle = '#8a5a34'; roundRect(c, -70, -30, 104, 52, 8); c.fill();
  c.fillStyle = '#f2d16b'; c.beginPath(); c.ellipse(-18, -36, 44, 24, 0, Math.PI, 0); c.fill(); // hay
  c.fillStyle = '#e0a83c'; c.beginPath(); c.ellipse(-30, -44, 26, 16, 0, Math.PI, 0); c.fill();
  for (const wx of [-48, 14]) {
    c.fillStyle = '#5d4028'; c.beginPath(); c.arc(wx, 28, 20, 0, 7); c.fill();
    c.strokeStyle = '#c9a86a'; c.lineWidth = 4;
    for (let i = 0; i < 4; i++) { const a = t * 2 + i * Math.PI / 2; c.beginPath(); c.moveTo(wx, 28); c.lineTo(wx + Math.cos(a) * 18, 28 + Math.sin(a) * 18); c.stroke(); }
  }
  // pony
  c.fillStyle = '#9c6b4a'; c.beginPath(); c.ellipse(78, -6, 42, 24, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(118, -26, 20, 14, -0.5, 0, 7); c.fill();
  c.fillStyle = '#6e4525'; c.beginPath(); c.ellipse(104, -34, 18, 9, -0.7, 0, 7); c.fill();
  c.fillStyle = '#7a5230'; for (const lx of [52, 70, 92, 106]) c.fillRect(lx, 10, 9, 30);
  c.strokeStyle = '#5d4028'; c.lineWidth = 5; c.beginPath(); c.moveTo(34, -14); c.lineTo(56, -12); c.stroke();
  c.restore();
}
