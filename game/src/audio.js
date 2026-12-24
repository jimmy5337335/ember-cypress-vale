// Tiny WebAudio synth: no audio files, everything is generated in the browser.
let ctx = null;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur = 0.18, type = 'sine', gain = 0.12, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, now);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), now + dur);
  g.gain.setValueAtTime(gain, now); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + dur);
}
export const sfx = {
  seed: () => { tone(880, 0.16, 'sine', 0.12); setTimeout(() => tone(1318, 0.22, 'sine', 0.1), 70); },
  quest: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.12), i * 110)),
  beacon: () => { tone(196, 0.7, 'triangle', 0.16); tone(392, 0.7, 'sine', 0.1); },
  bell: () => { tone(349, 1.6, 'sine', 0.2); tone(698, 1.2, 'sine', 0.08); tone(1046, 0.8, 'sine', 0.04); },
  splash: () => tone(300, 0.25, 'sine', 0.06, -160),
  step: () => tone(140 + Math.random() * 40, 0.06, 'triangle', 0.025),
  talk: () => tone(660, 0.1, 'triangle', 0.07),
};
