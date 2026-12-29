// Sound: everything is played on one recorded grand piano (piano.mp4), both the two calm original pieces
// and the short cues. Recording: Salamander Grand Piano by Alexander Holm, CC BY 3.0, trimmed and evened out.
// Browsers only allow sound after a tap, so unlock() must run inside a click handler.
const Sound = (() => {
  let ac, fxOut, muOut, quiet, on = { sfx: true, music: true };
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

  // piano.mp4 holds 16 notes, one every SLOT seconds, a minor third apart from D#2 (39) to C6 (84)
  const SLOT = 5.6, LOW = 39; let piano = null, asked = false, starts = [];
  async function fetchPiano() {
    if (asked) return; asked = true;
    try {
      const r = await fetch('piano.mp4'); if (!r.ok) throw 0;
      const raw = await r.arrayBuffer(), O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const buf = await new Promise((ok, no) => { const p = new O(1, 1, 44100).decodeAudioData(raw, ok, no); p?.catch?.(no); });
      const d = buf.getChannelData(0), R = buf.sampleRate; // decoders pad the start differently, so find where each note begins
      starts = Array.from({ length: 16 }, (_, i) => { let k = Math.floor(i * SLOT * R + .03 * R); const end = k + .3 * R; while (k < end && Math.abs(d[k]) < .004) k++; return Math.max(0, k / R - .002); });
      piano = buf;
    } catch { asked = false; } // try again at the next tap
  }

  function unlock() {
    session(); fetchPiano();
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const limit = ac.createDynamicsCompressor(); limit.threshold.value = -8; limit.ratio.value = 12; limit.attack.value = .003; limit.release.value = .2; limit.connect(ac.destination);
        const boost = ac.createGain(); boost.gain.value = 2.2; boost.connect(limit); // loud enough for a phone speaker
        fxOut = ac.createGain(); fxOut.connect(boost);
        muOut = ac.createGain(); muOut.gain.value = 0; muOut.connect(boost);
        const room = ac.createConvolver(), wet = ac.createGain(), n = ac.sampleRate * 2 | 0, tail = ac.createBuffer(2, n, ac.sampleRate);
        for (let c = 0; c < 2; c++) { const t = tail.getChannelData(c); for (let i = 0; i < n; i++) t[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
        room.buffer = tail; wet.gain.value = .3; muOut.connect(room); fxOut.connect(room); room.connect(wet).connect(boost);
      }
      wake(); level();
    } catch { ac = null; }
  }

  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const [, k, x, o] = n.match(/^([A-G])([b#]?)(\d)$/); return SEMI[k] + (x === '#') - (x === 'b') + (+o + 1) * 12; };
  // one note: the nearest recording, shifted at most a semitone; the damper falls after `len` seconds
  function key(note, len, vol, t, out) {
    const m = midi(note), i = Math.min(15, Math.max(0, Math.round((m - LOW) / 3))), rate = 2 ** ((m - LOW - i * 3) / 12);
    const n = ac.createBufferSource(), soft = ac.createBiquadFilter(), g = ac.createGain();
    n.buffer = piano; n.playbackRate.value = rate; soft.type = 'lowpass'; soft.frequency.value = 3600; soft.Q.value = .3;
    g.gain.setValueAtTime(vol * (.94 + Math.random() * .12), t); g.gain.setTargetAtTime(0, t + len, .28);
    n.connect(soft).connect(g).connect(out); n.start(t, starts[i], Math.min((SLOT - .25) / rate, len + 1.6));
  }
  const play = (list, gap, len, vol, wait = 0) => list.split(' ').forEach((n, i) => key(n, len, vol, ac.currentTime + .01 + wait + i * gap, fxOut));
  const FX = {
    tap: () => play('G5', 0, .15, .3),
    start: () => play('G4 B4 D5 G5', .09, .6, .5),
    step: () => play('D5', 0, .2, .3),
    right: () => { play('D5', 0, .25, .45); play('G5 B5', .08, .8, .55, .22); }, // the coin lands when the block is hit
    streak: () => { FX.right(); play('D5 G5 B5 D6', .09, .9, .4, .5); },
    wrong: () => { play('Bb3 G3', .2, .7, .55); play('D3 G2', .03, .5, .6, .56); }, // the low pair is the sandwich landing
    timeup: () => { play('D4 D4', .22, .4, .5); play('D3 G2', .03, .6, .6, .56); },
    tick: () => play('D6', 0, .08, .16),
    pause: () => play('D5 A4', .12, .4, .4),
    win: () => { play('G4 B4 D5 G5 B5', .13, 1.2, .5); play('D6', 0, 1.8, .5, .68); play('G3', 0, 1.8, .5, .68); },
    lose: () => { play('D5 B4 A4', .24, .8, .45); play('G4', 0, 1.6, .45, .76); play('G3', 0, 1.6, .4, .76); },
  };

  /* ---------- music: eighth-note steps, "." rests and "-" holds the note before ---------- */
  // a: melody; c: four left-hand notes per bar; roll: which of them each step plays (its length sets the bar)
  const TUNES = {
    home: { bpm: 80, lead: .5, left: .26, roll: '0 1 2 3 2 1',
      a: `A4 - C5 F5 - E5  D5 - - A4 - -  Bb4 - D5 G5 - F5  E5 - - C5 - -  F5 - G5 A5 - G5  F5 - D5 A4 - -  Bb4 - C5 D5 - Bb4  C5 - - - - .
          D5 - F5 Bb5 - A5  G5 - E5 C5 - -  F5 - E5 D5 - A4  C5 - - - - -  Bb4 - D5 F5 - D5  E5 - G5 Bb5 - G5  A5 - F5 C5 - A4  F4 - - - - .`,
      c: `F2 C3 F3 A3  D3 F3 A3 D4  Bb2 F3 Bb3 D4  C3 G3 Bb3 E4  A2 F3 A3 C4  D3 F3 A3 D4  G2 D3 G3 Bb3  C3 E3 G3 C4
          Bb2 F3 Bb3 D4  C3 G3 C4 E4  D3 F3 A3 D4  A2 E3 A3 C4  G2 D3 G3 Bb3  C3 G3 Bb3 E4  F2 C3 F3 A3  F2 C3 F3 A3` },
    quiz: { bpm: 60, lead: .52, left: .25, roll: '0 1 2 3 . 2 1 .',
      a: `B4 - - - D5 - - -  G4 - - - . . . .  E5 - - D5 C5 - - -  A4 - - - - - . .  D5 - - - F#5 - - -  E5 - - - C5 - - -  A4 - - B4 C5 - - -  A4 - - - - - . .
          D5 - - B4 G4 - - -  B4 - - - E5 - - -  G4 - - - C5 - E5 -  D5 - - - - - . .  C5 - - B4 A4 - - -  F#4 - - - A4 - - -  G4 - - - - - - -  . . . . . . . .`,
      c: `G2 D3 G3 B3  E3 G3 B3 E4  C3 G3 C4 E4  D3 F#3 A3 D4  B2 F#3 B3 D4  C3 G3 C4 E4  A2 E3 A3 C4  D3 F#3 A3 D4
          G2 D3 G3 B3  E3 G3 B3 E4  C3 G3 C4 E4  B2 G3 B3 D4  A2 E3 A3 C4  D3 F#3 A3 C4  G2 D3 G3 B3  G2 D3 G3 B3` },
  };
  for (const k in TUNES) for (const p of ['a', 'c', 'roll']) TUNES[k][p] = TUNES[k][p].trim().split(/\s+/);
  const hold = (row, i) => { let n = 1; while (row[i + n] === '-') n++; return n; };

  function level() { if (ac) muOut.gain.setTargetAtTime(on.music && !held ? 1 : 0, ac.currentTime, .06); }
  function pump() {
    if (!ac || !piano || !tune || !on.music || held || ac.state !== 'running') { if (ac) at = Math.max(at, ac.currentTime + .08); return; }
    const u = TUNES[tune]; if (at < ac.currentTime) at = ac.currentTime + .05;
    while (at < ac.currentTime + .3) {
      const len = 30 / u.bpm, bar = u.roll.length, i = pos % u.a.length, j = i % bar, n = u.a[i], r = u.roll[j], t = at + Math.random() * .008;
      if (n !== '.' && n !== '-') key(n, len * hold(u.a, i), u.lead * (j ? .88 : 1), t, muOut);
      if (r !== '.') key(u.c[Math.floor(i / bar) * 4 + +r], len * (bar - j), u.left * (j ? .8 : 1.15), t, muOut); // rings to the end of the bar, like the pedal
      at += len; pos++;
    }
  }
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : wake(); if (quiet) session(); });

  return {
    unlock, load: fetchPiano,
    set(o) { on = { ...on, ...o }; if (ac) session(); level(); },
    fx(name) { if (ac && piano && on.sfx) try { FX[name](); } catch { } },
    music(name, wait = 0) { if (tune !== name) { tune = name; pos = 0; at = ac ? ac.currentTime + .1 + wait : 0; } if (!timer) timer = setInterval(pump, 60); },
    hold(v) { held = v; level(); },
    get state() { return { ctx: ac?.state, piano: !!piano, tune, pos, held, ...on }; },
  };
})();
