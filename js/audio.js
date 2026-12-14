// SOUND EFFECTS
// All sounds are made with the Web Audio API (no sound files).
// Browsers allow sound only after the first click or tap, so call
// Kikr.audio.unlock() from an input handler.
window.Kikr = window.Kikr || {};

Kikr.audio = (function () {
  let ac = null;
  let master = null;
  let muted = false;
  let noiseBuffer = null;

  function unlock() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = muted ? 0 : 0.6;
      master.connect(ac.destination);
      // One second of white noise, used for "thump" and "whoosh" sounds.
      noiseBuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuffer.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === "suspended") ac.resume();
  }

  function setMuted(m) {
    muted = m;
    if (master) master.gain.value = m ? 0 : 0.6;
  }

  // A simple note: oscillator + volume envelope.
  function tone(freq, start, dur, type, vol, freqEnd) {
    if (!ac) return;
    const t = ac.currentTime + start;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function noise(start, dur, vol, filterFreq) {
    if (!ac) return;
    const t = ac.currentTime + start;
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const f = ac.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = filterFreq;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(master);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  return {
    unlock,
    setMuted,
    click() { tone(880, 0, 0.07, "square", 0.15); },
    step() { noise(0, 0.05, 0.12, 600); },
    kick(power) {
      tone(160, 0, 0.25, "sine", 0.9, 45);
      noise(0, 0.12, 0.5 + power * 0.4, 1800);
    },
    bounce(strength) {
      const v = Math.min(0.6, 0.08 + strength * 0.03);
      tone(120, 0, 0.15, "sine", v, 60);
      noise(0, 0.06, v * 0.6, 500);
    },
    coin() {
      tone(988, 0, 0.1, "square", 0.12);
      tone(1319, 0.08, 0.25, "square", 0.12);
    },
    record() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, "triangle", 0.3));
      tone(1568, 0.45, 0.5, "triangle", 0.25);
    },
    buy() {
      [784, 988, 1175].forEach((f, i) => tone(f, i * 0.07, 0.18, "square", 0.12));
    },
    error() { tone(200, 0, 0.2, "sawtooth", 0.15, 120); },
  };
})();
