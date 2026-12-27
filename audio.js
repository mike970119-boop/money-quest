// Sound: 8-bit effects and two calm original looping piano pieces, all synthesised with Web Audio.
// Browsers only allow sound after a tap, so unlock() must run inside a click handler.
const Sound = (() => {
  let ac, fxOut, muOut, hiss, wave, quiet, on = { sfx: true, music: true };
  let tune = null, pos = 0, at = 0, timer = 0, held = false;

  // iPhones mute web sound with the ring/silent switch unless the page asks for media playback.
  // Newer Safari has audioSession for that; older ones need a real <audio> element playing (here: silence).
  function session() {
    const any = on.music; // with the music off, mix with whatever the phone is already playing
    try {
      if (navigator.audioSession) { navigator.audioSession.type = any ? 'playback' : on.sfx ? 'ambient' : 'auto'; return; }
      if (!/iP(hone|ad|od)/.test(navigator.userAgent) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return;
      if (!quiet) {
        const n = 4000, v = new DataView(new ArrayBuffer(44 + n)), w = (p, s) => [...s].forEach((c, i) => v.setUint8(p + i, c.charCodeAt(0)));
        w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
        v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
        for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
        quiet = new Audio(URL.createObjectURL(new Blob([v], { type: 'audio/wav' }))); quiet.loop = true;
      }
      if (any && !document.hidden) quiet.play().catch(() => { }); else quiet.pause();
    } catch { }
  }
  const wake = () => { if (ac && ac.state !== 'running') ac.resume().catch(() => { }); }; // iOS also has an "interrupted" state, e.g. after a call

  function unlock() {
    session();
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        // louder for phone speakers; the compressor keeps stacked notes from clipping
        const boost = ac.createGain(), limit = ac.createDynamicsCompressor(); boost.gain.value = 2.6; limit.threshold.value = -10; limit.ratio.value = 12; limit.attack.value = .002; limit.release.value = .12;
        boost.connect(limit).connect(ac.destination);
        fxOut = ac.createGain(); fxOut.gain.value = 1; fxOut.connect(boost);
        muOut = ac.createGain(); muOut.gain.value = 0; muOut.connect(boost);
        wave = ac.createPeriodicWave(new Float32Array(9), new Float32Array([0, 1, .42, .26, .15, .08, .05, .03, .015])); // piano-like overtones
        const room = ac.createConvolver(), wet = ac.createGain(), n = ac.sampleRate * 2.2 | 0, tail = ac.createBuffer(2, n, ac.sampleRate);
        for (let c = 0; c < 2; c++) { const t = tail.getChannelData(c); for (let i = 0; i < n; i++) t[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
        room.buffer = tail; wet.gain.value = .45; muOut.connect(room).connect(wet).connect(boost);
        hiss = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate);
        const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      wake(); level();
    } catch { ac = null; }
  }

  // one note: from pitch a, sliding to b, starting in `wait` seconds
  function tone(a, b, len, type, vol, wait = 0, out = fxOut, when = ac.currentTime) {
    const o = ac.createOscillator(), g = ac.createGain(), t = when + wait;
    o.type = type; o.frequency.setValueAtTime(a, t); if (b !== a) o.frequency.exponentialRampToValueAtTime(b, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .005); g.gain.setValueAtTime(vol, t + len * .55); g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
  }
  function noise(len, vol, wait = 0, out = fxOut, when = ac.currentTime, cut = 1200) {
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = when + wait;
    n.buffer = hiss; f.type = 'highpass'; f.frequency.value = cut; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + len);
  }
  const run = (list, gap, len, vol, wait = 0) => list.forEach((f, i) => tone(f, f, len, 'square', vol, wait + i * gap));
  const FX = {
    tap: () => tone(520, 700, .06, 'square', .05),
    start: () => run([392, 494, 587, 784], .07, .11, .06),
    step: () => { noise(.04, .05); noise(.04, .05, .12); noise(.04, .05, .24); },
    // the jump comes first, the coin lands when the block is hit
    right: () => { tone(260, 620, .2, 'square', .045); tone(1175, 1175, .07, 'square', .06, .22); tone(1760, 1760, .3, 'square', .055, .29); },
    streak: () => { FX.right(); run([1047, 1319, 1568, 2093], .06, .1, .035, .5); },
    wrong: () => { noise(.12, .12, 0, fxOut, ac.currentTime, 500); tone(311, 156, .22, 'square', .06, .03); tone(147, 98, .28, 'triangle', .16, .22); },
    timeup: () => { [0, .16, .32].forEach(w => tone(440, 440, .09, 'square', .06, w)); tone(220, 110, .35, 'triangle', .16, .48); },
    tick: () => tone(1250, 1250, .03, 'square', .035),
    pause: () => { tone(660, 660, .07, 'square', .05); tone(440, 440, .1, 'square', .05, .08); },
    win: () => { run([523, 587, 698, 880, 1047], .11, .13, .06); tone(1397, 1397, .6, 'square', .06, .58); tone(349, 349, .7, 'triangle', .16, .58); },
    lose: () => { run([440, 392, 330], .17, .17, .05); tone(262, 247, .5, 'triangle', .16, .52); },
  };

  /* ---------- music: eighth-note steps, "." rests and "-" holds the note before ---------- */
  // a: melody; c: four left-hand notes per bar; roll: which of them each step plays (its length sets the bar)
  const TUNES = {
    home: { bpm: 80, lead: .042, left: .02, roll: '0 1 2 3 2 1',
      a: `A4 - C5 F5 - E5  D5 - - A4 - -  Bb4 - D5 G5 - F5  E5 - - C5 - -  F5 - G5 A5 - G5  F5 - D5 A4 - -  Bb4 - C5 D5 - Bb4  C5 - - - - .
          D5 - F5 Bb5 - A5  G5 - E5 C5 - -  F5 - E5 D5 - A4  C5 - - - - -  Bb4 - D5 F5 - D5  E5 - G5 Bb5 - G5  A5 - F5 C5 - A4  F4 - - - - .`,
      c: `F2 C3 F3 A3  D3 F3 A3 D4  Bb2 F3 Bb3 D4  C3 G3 Bb3 E4  A2 F3 A3 C4  D3 F3 A3 D4  G2 D3 G3 Bb3  C3 E3 G3 C4
          Bb2 F3 Bb3 D4  C3 G3 C4 E4  D3 F3 A3 D4  A2 E3 A3 C4  G2 D3 G3 Bb3  C3 G3 Bb3 E4  F2 C3 F3 A3  F2 C3 F3 A3` },
    quiz: { bpm: 60, lead: .036, left: .017, roll: '0 1 2 3 . 2 1 .',
      a: `B4 - - - D5 - - -  G4 - - - . . . .  E5 - - D5 C5 - - -  A4 - - - - - . .  D5 - - - F#5 - - -  E5 - - - C5 - - -  A4 - - B4 C5 - - -  A4 - - - - - . .
          D5 - - B4 G4 - - -  B4 - - - E5 - - -  G4 - - - C5 - E5 -  D5 - - - - - . .  C5 - - B4 A4 - - -  F#4 - - - A4 - - -  G4 - - - - - - -  . . . . . . . .`,
      c: `G2 D3 G3 B3  E3 G3 B3 E4  C3 G3 C4 E4  D3 F#3 A3 D4  B2 F#3 B3 D4  C3 G3 C4 E4  A2 E3 A3 C4  D3 F#3 A3 D4
          G2 D3 G3 B3  E3 G3 B3 E4  C3 G3 C4 E4  B2 G3 B3 D4  A2 E3 A3 C4  D3 F#3 A3 C4  G2 D3 G3 B3  G2 D3 G3 B3` },
  };
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => { const [, k, x, o] = n.match(/^([A-G])([b#]?)(\d)$/); return 440 * 2 ** ((SEMI[k] + (x === '#') - (x === 'b') + (o - 4) * 12 - 9) / 12); };
  for (const k in TUNES) for (const p of ['a', 'c', 'roll']) TUNES[k][p] = TUNES[k][p].trim().split(/\s+/);
  const hold = (row, i) => { let n = 1; while (row[i + n] === '-') n++; return n; };

  // one piano note: a soft strike that mellows and dies away, then the damper falls after `len`
  function key(f, len, vol, t) {
    const g = ac.createGain(), lp = ac.createBiquadFilter(), end = t + len + 1.6, v = vol * (.93 + Math.random() * .14);
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(5000, f * 3.5 + 700), t); lp.frequency.setTargetAtTime(f * 1.8 + 250, t, .3);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .018); g.gain.setTargetAtTime(0, t + .018, Math.max(.8, 2.2 - f / 600)); g.gain.setTargetAtTime(0, t + len, .3);
    for (const cents of [-2.5, 2.5]) { const o = ac.createOscillator(); o.setPeriodicWave(wave); o.frequency.value = f; o.detune.value = cents; o.connect(lp); o.start(t); o.stop(end); }
    lp.connect(g).connect(muOut);
  }

  function level() { if (ac) muOut.gain.setTargetAtTime(on.music && !held ? 1 : 0, ac.currentTime, .06); }
  function pump() {
    if (!ac || !tune || !on.music || held || ac.state !== 'running') { if (ac) at = Math.max(at, ac.currentTime + .08); return; }
    const u = TUNES[tune]; if (at < ac.currentTime) at = ac.currentTime + .05;
    while (at < ac.currentTime + .3) {
      const len = 30 / u.bpm, bar = u.roll.length, i = pos % u.a.length, j = i % bar, n = u.a[i], r = u.roll[j], t = at + Math.random() * .008;
      if (n !== '.' && n !== '-') key(hz(n), len * hold(u.a, i), u.lead * (j ? .88 : 1), t);
      if (r !== '.') key(hz(u.c[Math.floor(i / bar) * 4 + +r]), len * (bar - j), u.left * (j ? .8 : 1.15), t); // rings to the end of the bar, like the pedal
      at += len; pos++;
    }
  }
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : wake(); if (quiet) session(); });

  return {
    unlock,
    set(o) { on = { ...on, ...o }; if (ac) session(); level(); },
    fx(name) { if (ac && on.sfx) try { FX[name](); } catch { } },
    music(name, wait = 0) { if (tune !== name) { tune = name; pos = 0; at = ac ? ac.currentTime + .1 + wait : 0; } if (!timer) timer = setInterval(pump, 60); },
    hold(v) { held = v; level(); },
    get state() { return { ctx: ac?.state, tune, pos, held, ...on }; },
  };
})();
