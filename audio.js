// 8-bit sound: short effects and two original looping tunes, all synthesised with Web Audio.
// Browsers only allow sound after a tap, so unlock() must run inside a click handler.
const Sound = (() => {
  let ac, fxOut, muOut, hiss, quiet, on = { sfx: true, music: true };
  let tune = null, pos = 0, at = 0, timer = 0, fast = false, held = false;

  // iPhones mute web sound with the ring/silent switch unless the page asks for media playback.
  // Newer Safari has audioSession for that; older ones need a real <audio> element playing (here: silence).
  function session() {
    const any = on.sfx || on.music;
    try {
      if (navigator.audioSession) { navigator.audioSession.type = any ? 'playback' : 'auto'; return; }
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
  const TUNES = {
    home: { bpm: 138, lead: .032, bass: .085, hat: .018, type: 'square',
      a: 'G4 . C5 D5 E5 - D5 C5  A4 . C5 . E5 - - .  F5 - E5 D5 C5 . A4 .  B4 - D5 - G4 - - .  G4 . C5 D5 E5 - G5 -  G5 - E5 . B4 - - .  A4 C5 F5 . E5 - D5 -  D5 . B4 . C5 - - .  E5 - . E5 F5 - E5 D5  C5 . A4 . C5 - - .  D5 - . D5 E5 - D5 C5  B4 . G4 . B4 - - .  A4 . C5 . F5 - E5 .  G5 - E5 - C5 - - .  F5 E5 D5 . B4 - D5 .  C5 - - . . . . .',
      b: 'C3 A2 F2 G2 C3 E2 F2 G2 C3 A2 D3 G2 F2 C3 G2 C3', beat: '0 . 12 . 7 . 12 .' },
    quiz: { bpm: 96, lead: .05, bass: .075, hat: 0, type: 'triangle',
      a: 'A4 . C5 . E5 . C5 .  G4 . A4 . C5 . E5 .  F4 . A4 . C5 . A4 .  E4 . G4 . B4 . G4 .  A4 . C5 . E5 . G5 .  E5 . C5 . G4 . C5 .  D5 . A4 . F4 . A4 .  B4 . G4 . D4 . . .',
      b: 'A2 C3 F2 E2 A2 C3 D3 G2', beat: '0 - - . 7 - . .' },
  };
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = (n, up = 0) => 440 * 2 ** ((SEMI[n[0]] + (n[1] - 4) * 12 - 9 + up) / 12);
  for (const k in TUNES) { const u = TUNES[k]; u.a = u.a.split(/\s+/); u.b = u.b.split(/\s+/); u.beat = u.beat.split(/\s+/); }
  const hold = (row, i) => { let n = 1; while (row[i + n] === '-') n++; return n; };

  function level() { if (ac) muOut.gain.setTargetAtTime(on.music && !held ? 1 : 0, ac.currentTime, .06); }
  function pump() {
    if (!ac || !tune || !on.music || held || ac.state !== 'running') { if (ac) at = Math.max(at, ac.currentTime + .08); return; }
    const u = TUNES[tune]; if (at < ac.currentTime) at = ac.currentTime + .05;
    while (at < ac.currentTime + .3) {
      const len = 30 / u.bpm / (fast ? 1.3 : 1), i = pos % u.a.length, n = u.a[i], j = i % 8, b = u.beat[j];
      if (n !== '.' && n !== '-') tone(hz(n), hz(n), len * hold(u.a, i) * .92, u.type, u.lead, 0, muOut, at);
      if (b !== '.' && b !== '-') { const f = hz(u.b[Math.floor(i / 8)], +b); tone(f, f, len * hold(u.beat, j) * .9, 'triangle', u.bass, 0, muOut, at); }
      if (u.hat && j % 2) noise(.04, u.hat, 0, muOut, at, 6000);
      at += len; pos++;
    }
  }
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : wake(); if (quiet) session(); });

  return {
    unlock,
    set(o) { on = { ...on, ...o }; if (ac) session(); level(); },
    fx(name) { if (ac && on.sfx) try { FX[name](); } catch { } },
    music(name, wait = 0) { if (tune !== name) { tune = name; pos = 0; at = ac ? ac.currentTime + .1 + wait : 0; } fast = false; if (!timer) timer = setInterval(pump, 60); },
    hurry(v) { fast = v; },
    hold(v) { held = v; level(); },
    get state() { return { ctx: ac?.state, tune, pos, fast, held, ...on }; },
  };
})();
