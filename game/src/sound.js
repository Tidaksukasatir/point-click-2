// Nara and the Drifting Seed Vault — sound, synthesized and nothing else: no
// audio files, no network. A soft pluck when you take something, a low chime
// when a puzzle clicks open, and a little arpeggio when the vault opens.
// The context is created on the first user gesture, so it never autoplays.

let ctx = null;

function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, at, dur, type, vol) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ac.currentTime + at);
  gain.gain.linearRampToValueAtTime(vol, ac.currentTime + at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(gain); gain.connect(ac.destination);
  osc.start(ac.currentTime + at); osc.stop(ac.currentTime + at + dur + 0.05);
}

export const sound = {
  unlock() { tone(660, 0, 0.25, 'sine', 0.12); tone(880, 0.09, 0.3, 'sine', 0.12); },
  take() { tone(520, 0, 0.14, 'triangle', 0.1); tone(780, 0.07, 0.18, 'triangle', 0.1); },
  click() { tone(340, 0, 0.08, 'square', 0.05); },
  gravity() { tone(220, 0, 0.3, 'sine', 0.1); tone(330, 0.12, 0.3, 'sine', 0.08); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.4, 'sine', 0.12)); },
  error() { tone(180, 0, 0.18, 'sawtooth', 0.05); },
};
