// All sound is synthesised with WebAudio: no audio files, no network, nothing to load.
// Every call is guarded, and the context is only created after a user gesture, so a
// browser that refuses audio never breaks the game.
let context = null;

function audio() {
  if (context) return context;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
    return context;
  } catch {
    return null;
  }
}

/** A short sine blip that slides from `from` Hz to `to` Hz. */
function blip(from, to, seconds, volume, when = 0) {
  const ctx = audio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), start + seconds);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  } catch {
    // Sound is garnish: silence is always acceptable.
  }
}

/** A breath of filtered noise, for the lamp catching and the sea. */
function hush(seconds, volume, when = 0) {
  const ctx = audio();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const start = ctx.currentTime + when;
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, start);
    filter.frequency.exponentialRampToValueAtTime(300, start + seconds);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(start);
  } catch {
    // Silence is always acceptable.
  }
}

export const sfx = {
  /** Call once from the first pointer or key gesture. */
  unlock() {
    audio();
  },
  click() {
    blip(660, 520, 0.06, 0.08);
  },
  pickup() {
    blip(520, 520, 0.07, 0.1);
    blip(780, 780, 0.09, 0.1, 0.07);
  },
  door() {
    blip(180, 90, 0.25, 0.12);
    hush(0.3, 0.05, 0.05);
  },
  locked() {
    blip(140, 110, 0.12, 0.12);
    blip(140, 110, 0.12, 0.12, 0.14);
  },
  lamp() {
    hush(0.9, 0.16);
    blip(220, 660, 0.5, 0.08, 0.15);
  },
  fanfare() {
    [523, 659, 784, 1047].forEach((note, i) => blip(note, note, 0.22, 0.1, i * 0.13));
  },
};
