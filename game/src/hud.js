// Heads-up display: quest card, minimap with route, full map, banners, dialogue.
import { WORLD, RIVER, LAKE, ROADS, LANDMARKS } from './world-data.js';
import { QUESTS, BEACONS } from './quests.js';
import { roundRect } from './render.js';

const panel = (c, x, y, w, h) => {
  c.fillStyle = 'rgba(22,38,28,.86)'; roundRect(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = 'rgba(242,209,107,.75)'; c.lineWidth = 2; roundRect(c, x, y, w, h, 14); c.stroke();
};

export function drawHud(c, s, t) {
  // title ribbon
  panel(c, 18, 16, 356, 58);
  c.textAlign = 'left'; c.fillStyle = '#f7ead0'; c.font = 'bold 27px Georgia';
  c.fillText('🏮 Ember Cypress Vale', 34, 46);
  c.font = '15px Georgia'; c.fillStyle = '#cfe3c2';
  c.fillText('an open-world lantern journey', 36, 66);
  // quest card
  const q = QUESTS[s.quest];
  panel(c, 18, 86, 392, q ? 118 : 92);
  c.fillStyle = '#f2d16b'; c.font = 'bold 16px Georgia';
  c.fillText(q ? `✦ QUEST ${s.quest + 1} / ${QUESTS.length}` : '✦ VALE RESTORED', 34, 112);
  c.fillStyle = '#f7ead0'; c.font = 'bold 23px Georgia';
  c.fillText(q ? q.title : 'Every lantern burns again', 34, 140);
  c.font = '17px Georgia'; c.fillStyle = '#e6efdc';
  wrap(c, q ? q.text : 'Free-roam the vale: boat, cart, beacons and bell are yours.', 34, 166, 362, 22);
  if (q && q.need) {
    const got = s.quest === 1 ? s.seeds : BEACONS.filter((b) => b.lit).length;
    c.fillStyle = '#ffb347'; c.font = 'bold 19px Georgia';
    c.fillText(`${s.quest === 1 ? '◆' : '🔥'} ${got} / ${q.need}`, 330, 140);
  }
  // status row: hearts, stamina, seeds, mode
  panel(c, 18, 640, 470, 62);
  c.font = '24px Georgia'; c.fillStyle = '#e86a6a';
  c.fillText('♥'.repeat(s.hearts) + '♡'.repeat(5 - s.hearts), 34, 672);
  c.fillStyle = '#3c5a44'; roundRect(c, 190, 652, 130, 14, 7); c.fill();
  c.fillStyle = '#8fd07a'; roundRect(c, 190, 652, 130 * s.stamina, 14, 7); c.fill();
  c.fillStyle = '#f7ead0'; c.font = 'bold 19px Georgia';
  c.fillText(`◆ ${s.seeds} seeds`, 338, 668);
  c.font = '16px Georgia'; c.fillStyle = '#cfe3c2';
  c.fillText(s.mode === 'boat' ? '⛵ reed boat' : s.mode === 'cart' ? '🐴 pony cart' : '🚶 on foot', 338, 692);
  c.fillText('stamina', 190, 692);
  // controls
  panel(c, 742, 656, 520, 46);
  c.fillStyle = '#e6efdc'; c.font = '16.5px Georgia'; c.textAlign = 'center';
  c.fillText('WASD move · Shift sprint · E talk / ride · M map · wheel zoom', 1002, 685);
  c.textAlign = 'left';
  drawMinimap(c, s, t);
  // objective edge arrow
  if (q) {
    const dx = q.x - s.player.x, dy = q.y - s.player.y, d = Math.hypot(dx, dy);
    if (d > 520) {
      const a = Math.atan2(dy, dx), ax = 640 + Math.cos(a) * 300, ay = 330 + Math.sin(a) * 210;
      c.save(); c.translate(ax, ay); c.rotate(a);
      c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(26, 0); c.lineTo(-14, -16); c.lineTo(-6, 0); c.lineTo(-14, 16); c.closePath(); c.fill();
      c.restore();
      c.fillStyle = '#fff3d6'; c.font = 'bold 17px Georgia'; c.textAlign = 'center';
      c.fillText(`${Math.round(d / 10)}m`, ax, ay + 38); c.textAlign = 'left';
    }
  }
  if (s.banner && t < s.banner.until) {
    c.globalAlpha = Math.min(1, (s.banner.until - t) / 0.6);
    panel(c, 390, 26, 500, 74);
    c.textAlign = 'center'; c.fillStyle = '#f2d16b'; c.font = 'bold 30px Georgia';
    c.fillText(s.banner.title, 640, 60);
    c.fillStyle = '#e6efdc'; c.font = '18px Georgia'; c.fillText(s.banner.sub, 640, 86);
    c.globalAlpha = 1; c.textAlign = 'left';
  }
  if (s.dialogue) {
    panel(c, 240, 520, 800, 104);
    c.fillStyle = '#f2d16b'; c.font = 'bold 22px Georgia'; c.fillText(s.dialogue.name, 268, 554);
    c.fillStyle = '#f7ead0'; c.font = '20px Georgia'; wrap(c, s.dialogue.line, 268, 584, 744, 26);
    c.fillStyle = '#cfe3c2'; c.font = '15px Georgia'; c.fillText('E / click to close', 920, 612);
  }
  if (s.prompt) {
    c.font = 'bold 20px Georgia'; const w = c.measureText(s.prompt).width + 44;
    panel(c, 640 - w / 2, 596, w, 42);
    c.fillStyle = '#fff3d6'; c.textAlign = 'center'; c.fillText(s.prompt, 640, 624); c.textAlign = 'left';
  }
  if (s.mapOpen) drawFullMap(c, s, t);
  if (s.title) drawTitle(c, t);
}

function wrap(c, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (c.measureText(line + w).width > maxW && line) { c.fillText(line, x, yy); line = ''; yy += lh; }
    line += w + ' ';
  }
  c.fillText(line.trim(), x, yy);
}

function mapBase(c, x, y, w, h, s, t, labels) {
  const sx = w / WORLD.w, sy = h / WORLD.h, P = (px, py) => [x + px * sx, y + py * sy];
  c.fillStyle = '#a8c686'; roundRect(c, x, y, w, h, 12); c.fill();
  c.save(); roundRect(c, x, y, w, h, 12); c.clip();
  c.fillStyle = '#d9b45c'; c.fillRect(...P(330, 430), 520 * sx, 330 * sy);
  c.fillStyle = '#4699b8';
  c.beginPath(); c.ellipse(...P(LAKE.x, LAKE.y), LAKE.rx * sx, LAKE.ry * sy, 0, 0, 7); c.fill();
  c.strokeStyle = '#4699b8'; c.lineWidth = Math.max(4, 150 * sx); c.lineCap = c.lineJoin = 'round';
  c.beginPath(); RIVER.forEach(([px, py], i) => { const [mx, my] = P(px, py); i ? c.lineTo(mx, my) : c.moveTo(mx, my); }); c.stroke();
  c.strokeStyle = '#dcbf87'; c.lineWidth = Math.max(2.5, 36 * sx);
  for (const r of ROADS) { c.beginPath(); r.forEach(([px, py], i) => { const [mx, my] = P(px, py); i ? c.lineTo(mx, my) : c.moveTo(mx, my); }); c.stroke(); }
  // quest route: dotted gold from player to objective
  const q = QUESTS[s.quest];
  if (q) {
    c.strokeStyle = '#ff9d2e'; c.lineWidth = labels ? 5 : 3.5; c.setLineDash([2, 11]); c.lineCap = 'round';
    c.beginPath(); c.moveTo(...P(s.player.x, s.player.y)); c.lineTo(...P(q.x, q.y)); c.stroke(); c.setLineDash([]);
    const [qx, qy] = P(q.x, q.y), pulse = 1 + Math.sin(t * 5) * 0.25;
    c.fillStyle = '#ffb347'; star(c, qx, qy, (labels ? 17 : 12) * pulse);
    c.strokeStyle = '#8a4b12'; c.lineWidth = 2; star(c, qx, qy, (labels ? 17 : 12) * pulse, true);
  }
  for (const b of BEACONS) {
    const [bx, by] = P(b.x, b.y);
    c.fillStyle = b.lit ? '#ffb347' : '#6b7280';
    c.beginPath(); c.arc(bx, by, labels ? 8 : 5, 0, 7); c.fill();
  }
  for (const l of LANDMARKS) {
    const [lx, ly] = P(l.x, l.y);
    c.fillStyle = '#274d33'; c.beginPath(); c.arc(lx, ly, labels ? 7 : 4.5, 0, 7); c.fill();
    c.fillStyle = '#f7ead0'; c.beginPath(); c.arc(lx, ly, labels ? 3.4 : 2.2, 0, 7); c.fill();
    if (labels) {
      c.font = 'bold 19px Georgia'; c.textAlign = 'center';
      c.fillStyle = 'rgba(24,42,30,.85)';
      const tw = c.measureText(`${l.icon} ${l.name}`).width + 18;
      roundRect(c, lx - tw / 2, ly - 36, tw, 27, 13); c.fill();
      c.fillStyle = '#f7ead0'; c.fillText(`${l.icon} ${l.name}`, lx, ly - 16);
    }
  }
  const [px, py] = P(s.player.x, s.player.y);
  c.fillStyle = '#c94f43'; c.beginPath(); c.arc(px, py, labels ? 11 : 8, 0, 7); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(px, py, labels ? 11 : 8, 0, 7); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, 3.4, 0, 7); c.fill();
  c.restore();
  c.strokeStyle = 'rgba(242,209,107,.9)'; c.lineWidth = 2.5; roundRect(c, x, y, w, h, 12); c.stroke();
}
function star(c, x, y, r, strokeOnly = false) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); strokeOnly ? c.stroke() : c.fill();
}
function drawMinimap(c, s, t) {
  panel(c, 946, 16, 316, 248);
  c.fillStyle = '#f2d16b'; c.font = 'bold 16px Georgia'; c.textAlign = 'left';
  c.fillText('🗺 VALE MAP', 962, 40);
  c.fillStyle = '#cfe3c2'; c.font = '14px Georgia'; c.fillText('M for full map · ★ quest', 1086, 40);
  mapBase(c, 958, 50, 292, 202, s, t, false);
}
function drawFullMap(c, s, t) {
  c.fillStyle = 'rgba(10,22,15,.72)'; c.fillRect(0, 0, 1280, 720);
  panel(c, 90, 36, 1100, 648);
  c.textAlign = 'center'; c.fillStyle = '#f7ead0'; c.font = 'bold 34px Georgia';
  c.fillText('🗺  Map of Ember Cypress Vale', 640, 86);
  c.font = '18px Georgia'; c.fillStyle = '#cfe3c2';
  c.fillText('Gold dotted route leads to your quest ★  ·  walk the ring road, boat the river, cart the lanes  ·  M / click to close', 640, 114);
  mapBase(c, 130, 130, 1020, 520, s, t, true);
  c.textAlign = 'left';
}
function drawTitle(c, t) {
  c.fillStyle = 'rgba(12,26,18,.45)'; c.fillRect(0, 0, 1280, 720);
  panel(c, 290, 150, 700, 400);
  c.textAlign = 'center';
  c.font = '64px Georgia'; c.fillText('🏮', 640, 248);
  c.fillStyle = '#f7ead0'; c.font = 'bold 54px Georgia'; c.fillText('Ember Cypress Vale', 640, 316);
  c.font = 'italic 23px Georgia'; c.fillStyle = '#f2d16b';
  c.fillText('Cross a whole valley on foot, by reed boat and pony cart.', 640, 356);
  c.font = '20px Georgia'; c.fillStyle = '#e6efdc';
  c.fillText('Gather ember seeds · light three beacons · ring the shrine bell', 640, 398);
  c.fillText('WASD move · E talk / ride · M map · Shift sprint', 640, 434);
  if (Math.sin(t * 3) > -0.4) { c.fillStyle = '#ffb347'; c.font = 'bold 26px Georgia'; c.fillText('— press any key or click to begin —', 640, 500); }
  c.textAlign = 'left';
}
